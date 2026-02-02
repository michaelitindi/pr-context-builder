import axios from 'axios';
import { logger } from '../utils/logger.js';

interface SummaryInput {
  prTitle: string;
  prBody: string;
  filesChanged: any[];
  jiraTickets: any[];
  linearIssues: any[];
}

interface SummaryOutput {
  summary: string;
  keyChanges: string[];
  suggestedFocus: string[];
}

export class AISummaryService {
  static async generateSummary(input: SummaryInput): Promise<SummaryOutput | null> {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      logger.warn('OpenAI API key not configured');
      return null;
    }
    
    const prompt = buildPrompt(input);
    
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are a senior software engineer helping code reviewers understand pull requests quickly. 
Your job is to provide concise, actionable summaries that help reviewers focus on what matters.
Be specific about what changed and why. Avoid generic statements.
Format your response as JSON with these fields:
- summary: 2-3 sentences explaining the PR's purpose and approach
- keyChanges: Array of 3-5 specific technical changes (be precise about files/components affected)
- suggestedFocus: Array of 2-3 areas the reviewer should pay special attention to`,
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 500,
          response_format: { type: 'json_object' },
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      const content = response.data.choices[0]?.message?.content;
      
      if (!content) {
        logger.warn('Empty response from OpenAI');
        return null;
      }
      
      try {
        const parsed = JSON.parse(content);
        return {
          summary: parsed.summary || 'Unable to generate summary',
          keyChanges: parsed.keyChanges || [],
          suggestedFocus: parsed.suggestedFocus || [],
        };
      } catch {
        logger.warn('Failed to parse OpenAI response as JSON');
        return {
          summary: content,
          keyChanges: [],
          suggestedFocus: [],
        };
      }
    } catch (error: any) {
      logger.error('OpenAI API error:', error.response?.data || error.message);
      return null;
    }
  }
}

function buildPrompt(input: SummaryInput): string {
  const { prTitle, prBody, filesChanged, jiraTickets, linearIssues } = input;
  
  let prompt = `# Pull Request: ${prTitle}\n\n`;
  
  if (prBody) {
    prompt += `## Description\n${prBody.substring(0, 1000)}\n\n`;
  }
  
  prompt += `## Files Changed (${filesChanged.length} files)\n`;
  for (const file of filesChanged.slice(0, 15)) {
    prompt += `- ${file.filename} (+${file.additions}/-${file.deletions})\n`;
  }
  if (filesChanged.length > 15) {
    prompt += `... and ${filesChanged.length - 15} more files\n`;
  }
  
  if (jiraTickets.length > 0) {
    prompt += `\n## Related Jira Tickets\n`;
    for (const ticket of jiraTickets) {
      prompt += `- ${ticket.key}: ${ticket.summary} (${ticket.status})\n`;
    }
  }
  
  if (linearIssues.length > 0) {
    prompt += `\n## Related Linear Issues\n`;
    for (const issue of linearIssues) {
      prompt += `- ${issue.identifier}: ${issue.title} (${issue.state})\n`;
    }
  }
  
  prompt += `\nProvide a summary for code reviewers.`;
  
  return prompt;
}
