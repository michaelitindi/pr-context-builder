import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { oauthTokens, cachedPrContext, summaryFeedback } from '../db/schema.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { GitHubService } from '../services/github.js';
import { JiraService } from '../services/jira.js';
import { SlackService } from '../services/slack.js';
import { LinearService } from '../services/linear.js';
import { AISummaryService } from '../services/ai-summary.js';
import { RiskAnalyzer } from '../services/risk-analyzer.js';
import { eq, and, gt } from 'drizzle-orm';
import { logger } from '../utils/logger.js';

const router = Router();

// PR context request schema
const prContextSchema = z.object({
  owner: z.string(),
  repo: z.string(),
  prNumber: z.number(),
  forceRefresh: z.boolean().optional(),
});

// Get PR context
router.post('/pr', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const { owner, repo, prNumber, forceRefresh } = prContextSchema.parse(req.body);
    
    // Check cache first (if not force refresh)
    if (!forceRefresh) {
      const [cached] = await db
        .select()
        .from(cachedPrContext)
        .where(and(
          eq(cachedPrContext.userId, userId),
          eq(cachedPrContext.repoOwner, owner),
          eq(cachedPrContext.repoName, repo),
          eq(cachedPrContext.prNumber, prNumber),
          gt(cachedPrContext.expiresAt, new Date())
        ))
        .limit(1);
      
      if (cached) {
        logger.debug(`Returning cached context for ${owner}/${repo}#${prNumber}`);
        return res.json(cached.contextData);
      }
    }
    
    // Get user's OAuth tokens
    const tokens = await db
      .select()
      .from(oauthTokens)
      .where(eq(oauthTokens.userId, userId));
    
    const githubToken = tokens.find(t => t.provider === 'github');
    if (!githubToken) {
      throw new AppError('GitHub not connected', 401);
    }
    
    // Fetch PR data from GitHub
    const prData = await GitHubService.getPullRequest(
      githubToken.accessToken,
      owner,
      repo,
      prNumber
    );
    
    const filesChanged = await GitHubService.getPullRequestFiles(
      githubToken.accessToken,
      owner,
      repo,
      prNumber
    );
    
    // Extract ticket references from PR
    const ticketRefs = extractTicketReferences(prData.title + ' ' + prData.body);
    
    // Fetch Jira tickets (if connected)
    let jiraTickets: any[] = [];
    const jiraToken = tokens.find(t => t.provider === 'jira');
    if (jiraToken && ticketRefs.jira.length > 0) {
      const metadata = jiraToken.metadata as { cloudId?: string };
      if (metadata?.cloudId) {
        jiraTickets = await Promise.all(
          ticketRefs.jira.map(key => 
            JiraService.getIssue(jiraToken.accessToken, metadata.cloudId!, key)
              .catch(() => null)
          )
        );
        jiraTickets = jiraTickets.filter(Boolean);
      }
    }
    
    // Fetch Linear issues (if connected)
    let linearIssues: any[] = [];
    const linearToken = tokens.find(t => t.provider === 'linear');
    if (linearToken && ticketRefs.linear.length > 0) {
      linearIssues = await Promise.all(
        ticketRefs.linear.map(id => 
          LinearService.getIssue(linearToken.accessToken, id)
            .catch(() => null)
        )
      );
      linearIssues = linearIssues.filter(Boolean);
    }
    
    // Search Slack for related threads (if connected)
    let slackThreads: any[] = [];
    const slackToken = tokens.find(t => t.provider === 'slack');
    if (slackToken) {
      const searchQuery = `${owner}/${repo} ${prNumber}`;
      slackThreads = await SlackService.searchMessages(
        slackToken.accessToken,
        searchQuery
      ).catch(() => []);
    }
    
    // Analyze risks
    const riskAnalysis = RiskAnalyzer.analyze(prData, filesChanged);
    
    // Generate AI summary
    let aiSummary = null;
    if (process.env.OPENAI_API_KEY) {
      aiSummary = await AISummaryService.generateSummary({
        prTitle: prData.title,
        prBody: prData.body,
        filesChanged,
        jiraTickets,
        linearIssues,
      }).catch(err => {
        logger.error('AI summary generation failed:', err);
        return null;
      });
    }
    
    // Suggest reviewers
    const suggestedReviewers = await GitHubService.getSuggestedReviewers(
      githubToken.accessToken,
      owner,
      repo,
      filesChanged
    );
    
    // Build context response
    const context = {
      pr: {
        number: prData.number,
        title: prData.title,
        body: prData.body,
        state: prData.state,
        author: {
          login: prData.user.login,
          avatarUrl: prData.user.avatar_url,
        },
        createdAt: prData.created_at,
        updatedAt: prData.updated_at,
        additions: prData.additions,
        deletions: prData.deletions,
        changedFiles: prData.changed_files,
      },
      filesChanged: filesChanged.map((f: any) => ({
        filename: f.filename,
        status: f.status,
        additions: f.additions,
        deletions: f.deletions,
        patch: f.patch?.substring(0, 500), // Truncate patches
      })),
      jiraTickets: jiraTickets.map(formatJiraTicket),
      linearIssues: linearIssues.map(formatLinearIssue),
      slackThreads: slackThreads.map(formatSlackThread),
      riskAnalysis,
      aiSummary,
      suggestedReviewers,
      fetchedAt: new Date().toISOString(),
    };
    
    // Cache the context
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
    
    await db
      .insert(cachedPrContext)
      .values({
        userId,
        repoOwner: owner,
        repoName: repo,
        prNumber,
        contextData: context,
        aiSummary: aiSummary?.summary,
        riskScore: riskAnalysis.level,
        riskFactors: riskAnalysis.factors,
        expiresAt,
      })
      .onConflictDoUpdate({
        target: [cachedPrContext.userId, cachedPrContext.repoOwner, cachedPrContext.repoName, cachedPrContext.prNumber],
        set: {
          contextData: context,
          aiSummary: aiSummary?.summary,
          riskScore: riskAnalysis.level,
          riskFactors: riskAnalysis.factors,
          expiresAt,
          updatedAt: new Date(),
        },
      });
    
    res.json(context);
  } catch (error) {
    next(error);
  }
});

// Submit feedback on AI summary
router.post('/feedback', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const feedbackSchema = z.object({
      owner: z.string(),
      repo: z.string(),
      prNumber: z.number(),
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
    });
    
    const { owner, repo, prNumber, rating, comment } = feedbackSchema.parse(req.body);
    
    await db.insert(summaryFeedback).values({
      userId,
      repoOwner: owner,
      repoName: repo,
      prNumber,
      rating,
      comment,
    });
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// Helper functions
function extractTicketReferences(text: string): { jira: string[]; linear: string[] } {
  const jiraPattern = /([A-Z][A-Z0-9]+-\d+)/g;
  const linearPattern = /([A-Z]{2,}-\d+)/g; // Linear uses similar pattern
  
  const jiraMatches = text.match(jiraPattern) || [];
  const linearMatches: string[] = []; // Would need different pattern for Linear
  
  return {
    jira: [...new Set(jiraMatches)],
    linear: [...new Set(linearMatches)],
  };
}

function formatJiraTicket(ticket: any) {
  if (!ticket) return null;
  return {
    key: ticket.key,
    summary: ticket.fields?.summary,
    status: ticket.fields?.status?.name,
    statusCategory: ticket.fields?.status?.statusCategory?.name,
    assignee: ticket.fields?.assignee ? {
      name: ticket.fields.assignee.displayName,
      avatarUrl: ticket.fields.assignee.avatarUrls?.['48x48'],
    } : null,
    priority: ticket.fields?.priority?.name,
    type: ticket.fields?.issuetype?.name,
    description: ticket.fields?.description?.substring(0, 500),
    url: `https://your-domain.atlassian.net/browse/${ticket.key}`,
  };
}

function formatLinearIssue(issue: any) {
  if (!issue) return null;
  return {
    id: issue.id,
    identifier: issue.identifier,
    title: issue.title,
    state: issue.state?.name,
    assignee: issue.assignee ? {
      name: issue.assignee.name,
      avatarUrl: issue.assignee.avatarUrl,
    } : null,
    priority: issue.priority,
    url: issue.url,
  };
}

function formatSlackThread(thread: any) {
  if (!thread) return null;
  return {
    channel: thread.channel?.name,
    permalink: thread.permalink,
    text: thread.text?.substring(0, 300),
    user: thread.user,
    timestamp: thread.ts,
    replyCount: thread.reply_count || 0,
  };
}

export default router;
