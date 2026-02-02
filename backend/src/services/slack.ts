import axios from 'axios';
import { logger } from '../utils/logger.js';

const SLACK_API = 'https://slack.com/api';

export class SlackService {
  static async exchangeCodeForToken(code: string) {
    const response = await axios.post(
      `${SLACK_API}/oauth.v2.access`,
      null,
      {
        params: {
          client_id: process.env.SLACK_CLIENT_ID,
          client_secret: process.env.SLACK_CLIENT_SECRET,
          code,
          redirect_uri: process.env.SLACK_CALLBACK_URL,
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    
    if (!response.data.ok) {
      throw new Error(response.data.error || 'Slack OAuth failed');
    }
    
    return response.data;
  }
  
  static async searchMessages(accessToken: string, query: string, count = 10) {
    try {
      const response = await axios.get(
        `${SLACK_API}/search.messages`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          params: {
            query,
            count,
            sort: 'timestamp',
            sort_dir: 'desc',
          },
        }
      );
      
      if (!response.data.ok) {
        logger.warn(`Slack search failed: ${response.data.error}`);
        return [];
      }
      
      return response.data.messages?.matches || [];
    } catch (error) {
      logger.error('Error searching Slack:', error);
      return [];
    }
  }
  
  static async getConversationHistory(
    accessToken: string,
    channelId: string,
    threadTs?: string
  ) {
    const endpoint = threadTs 
      ? `${SLACK_API}/conversations.replies`
      : `${SLACK_API}/conversations.history`;
    
    const response = await axios.get(endpoint, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      params: {
        channel: channelId,
        ...(threadTs && { ts: threadTs }),
        limit: 20,
      },
    });
    
    if (!response.data.ok) {
      throw new Error(response.data.error || 'Failed to get conversation history');
    }
    
    return response.data.messages;
  }
  
  static async getUserInfo(accessToken: string, userId: string) {
    const response = await axios.get(
      `${SLACK_API}/users.info`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          user: userId,
        },
      }
    );
    
    if (!response.data.ok) {
      throw new Error(response.data.error || 'Failed to get user info');
    }
    
    return response.data.user;
  }
  
  static async getPermalink(
    accessToken: string,
    channelId: string,
    messageTs: string
  ) {
    const response = await axios.get(
      `${SLACK_API}/chat.getPermalink`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        params: {
          channel: channelId,
          message_ts: messageTs,
        },
      }
    );
    
    if (!response.data.ok) {
      return null;
    }
    
    return response.data.permalink;
  }
}
