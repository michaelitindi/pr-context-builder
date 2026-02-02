import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { users, oauthTokens, userSettings } from '../db/schema.js';
import { generateToken, authenticate, AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { GitHubService } from '../services/github.js';
import { JiraService } from '../services/jira.js';
import { SlackService } from '../services/slack.js';
import { LinearService } from '../services/linear.js';
import { eq, and } from 'drizzle-orm';
import { logger } from '../utils/logger.js';

const router = Router();

// OAuth callback schema
const oauthCallbackSchema = z.object({
  code: z.string(),
  state: z.string().optional(),
});

// GitHub OAuth - Initiate
router.get('/github', (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const redirectUri = process.env.GITHUB_CALLBACK_URL;
  const scope = 'read:user user:email repo';
  
  const authUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`;
  
  res.json({ url: authUrl });
});

// GitHub OAuth - Callback
router.post('/github/callback', async (req, res, next) => {
  try {
    const { code } = oauthCallbackSchema.parse(req.body);
    
    const tokenData = await GitHubService.exchangeCodeForToken(code);
    const userInfo = await GitHubService.getUserInfo(tokenData.access_token);
    
    // Find or create user
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, userInfo.email))
      .limit(1);
    
    if (!user) {
      [user] = await db
        .insert(users)
        .values({
          email: userInfo.email,
          name: userInfo.name,
          avatarUrl: userInfo.avatar_url,
        })
        .returning();
      
      // Create default settings for new user
      await db.insert(userSettings).values({ userId: user.id });
    }
    
    // Store/update OAuth token
    const existingToken = await db
      .select()
      .from(oauthTokens)
      .where(and(
        eq(oauthTokens.userId, user.id),
        eq(oauthTokens.provider, 'github')
      ))
      .limit(1);
    
    if (existingToken.length > 0) {
      await db
        .update(oauthTokens)
        .set({
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
          scope: tokenData.scope,
          updatedAt: new Date(),
        })
        .where(eq(oauthTokens.id, existingToken[0].id));
    } else {
      await db.insert(oauthTokens).values({
        userId: user.id,
        provider: 'github',
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        scope: tokenData.scope,
        metadata: { login: userInfo.login },
      });
    }
    
    const jwt = generateToken(user.id, user.email);
    
    res.json({
      token: jwt,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Jira OAuth - Initiate
router.get('/jira', (req, res) => {
  const clientId = process.env.JIRA_CLIENT_ID;
  const redirectUri = process.env.JIRA_CALLBACK_URL;
  const scope = 'read:jira-work read:jira-user offline_access';
  
  const authUrl = `https://auth.atlassian.com/authorize?audience=api.atlassian.com&client_id=${clientId}&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirectUri!)}&response_type=code&prompt=consent`;
  
  res.json({ url: authUrl });
});

// Jira OAuth - Callback
router.post('/jira/callback', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { code } = oauthCallbackSchema.parse(req.body);
    const userId = req.user!.userId;
    
    const tokenData = await JiraService.exchangeCodeForToken(code);
    
    // Get Jira cloud ID
    const cloudId = await JiraService.getCloudId(tokenData.access_token);
    
    // Store/update token
    const existingToken = await db
      .select()
      .from(oauthTokens)
      .where(and(
        eq(oauthTokens.userId, userId),
        eq(oauthTokens.provider, 'jira')
      ))
      .limit(1);
    
    if (existingToken.length > 0) {
      await db
        .update(oauthTokens)
        .set({
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
          expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
          scope: tokenData.scope,
          metadata: { cloudId },
          updatedAt: new Date(),
        })
        .where(eq(oauthTokens.id, existingToken[0].id));
    } else {
      await db.insert(oauthTokens).values({
        userId,
        provider: 'jira',
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
        scope: tokenData.scope,
        metadata: { cloudId },
      });
    }
    
    res.json({ success: true, provider: 'jira' });
  } catch (error) {
    next(error);
  }
});

// Slack OAuth - Initiate
router.get('/slack', (req, res) => {
  const clientId = process.env.SLACK_CLIENT_ID;
  const redirectUri = process.env.SLACK_CALLBACK_URL;
  const scope = 'channels:history channels:read search:read users:read';
  
  const authUrl = `https://slack.com/oauth/v2/authorize?client_id=${clientId}&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirectUri!)}`;
  
  res.json({ url: authUrl });
});

// Slack OAuth - Callback
router.post('/slack/callback', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { code } = oauthCallbackSchema.parse(req.body);
    const userId = req.user!.userId;
    
    const tokenData = await SlackService.exchangeCodeForToken(code);
    
    // Store/update token
    const existingToken = await db
      .select()
      .from(oauthTokens)
      .where(and(
        eq(oauthTokens.userId, userId),
        eq(oauthTokens.provider, 'slack')
      ))
      .limit(1);
    
    if (existingToken.length > 0) {
      await db
        .update(oauthTokens)
        .set({
          accessToken: tokenData.access_token,
          scope: tokenData.scope,
          metadata: { 
            teamId: tokenData.team?.id,
            teamName: tokenData.team?.name,
          },
          updatedAt: new Date(),
        })
        .where(eq(oauthTokens.id, existingToken[0].id));
    } else {
      await db.insert(oauthTokens).values({
        userId,
        provider: 'slack',
        accessToken: tokenData.access_token,
        scope: tokenData.scope,
        metadata: { 
          teamId: tokenData.team?.id,
          teamName: tokenData.team?.name,
        },
      });
    }
    
    res.json({ success: true, provider: 'slack' });
  } catch (error) {
    next(error);
  }
});

// Linear OAuth - Initiate
router.get('/linear', (req, res) => {
  const clientId = process.env.LINEAR_CLIENT_ID;
  const redirectUri = process.env.LINEAR_CALLBACK_URL;
  const scope = 'read';
  
  const authUrl = `https://linear.app/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri!)}&response_type=code&scope=${scope}`;
  
  res.json({ url: authUrl });
});

// Linear OAuth - Callback
router.post('/linear/callback', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { code } = oauthCallbackSchema.parse(req.body);
    const userId = req.user!.userId;
    
    const tokenData = await LinearService.exchangeCodeForToken(code);
    
    // Store/update token
    const existingToken = await db
      .select()
      .from(oauthTokens)
      .where(and(
        eq(oauthTokens.userId, userId),
        eq(oauthTokens.provider, 'linear')
      ))
      .limit(1);
    
    if (existingToken.length > 0) {
      await db
        .update(oauthTokens)
        .set({
          accessToken: tokenData.access_token,
          scope: tokenData.scope,
          expiresAt: tokenData.expires_in 
            ? new Date(Date.now() + tokenData.expires_in * 1000)
            : null,
          updatedAt: new Date(),
        })
        .where(eq(oauthTokens.id, existingToken[0].id));
    } else {
      await db.insert(oauthTokens).values({
        userId,
        provider: 'linear',
        accessToken: tokenData.access_token,
        scope: tokenData.scope,
        expiresAt: tokenData.expires_in 
          ? new Date(Date.now() + tokenData.expires_in * 1000)
          : null,
      });
    }
    
    res.json({ success: true, provider: 'linear' });
  } catch (error) {
    next(error);
  }
});

// Get connected accounts
router.get('/connections', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const tokens = await db
      .select({
        provider: oauthTokens.provider,
        createdAt: oauthTokens.createdAt,
        metadata: oauthTokens.metadata,
      })
      .from(oauthTokens)
      .where(eq(oauthTokens.userId, userId));
    
    const connections = {
      github: tokens.find(t => t.provider === 'github') || null,
      jira: tokens.find(t => t.provider === 'jira') || null,
      slack: tokens.find(t => t.provider === 'slack') || null,
      linear: tokens.find(t => t.provider === 'linear') || null,
    };
    
    res.json(connections);
  } catch (error) {
    next(error);
  }
});

// Disconnect a service
router.delete('/connections/:provider', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const { provider } = req.params;
    
    if (!['github', 'jira', 'slack', 'linear'].includes(provider)) {
      throw new AppError('Invalid provider', 400);
    }
    
    await db
      .delete(oauthTokens)
      .where(and(
        eq(oauthTokens.userId, userId),
        eq(oauthTokens.provider, provider)
      ));
    
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// Get current user
router.get('/me', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    if (!user) {
      throw new AppError('User not found', 404);
    }
    
    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
