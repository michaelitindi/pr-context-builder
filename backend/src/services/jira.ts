import axios from 'axios';
import { logger } from '../utils/logger.js';

const JIRA_AUTH = 'https://auth.atlassian.com';
const JIRA_API = 'https://api.atlassian.com';

export class JiraService {
  static async exchangeCodeForToken(code: string) {
    const response = await axios.post(
      `${JIRA_AUTH}/oauth/token`,
      {
        grant_type: 'authorization_code',
        client_id: process.env.JIRA_CLIENT_ID,
        client_secret: process.env.JIRA_CLIENT_SECRET,
        code,
        redirect_uri: process.env.JIRA_CALLBACK_URL,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    
    return response.data;
  }
  
  static async refreshToken(refreshToken: string) {
    const response = await axios.post(
      `${JIRA_AUTH}/oauth/token`,
      {
        grant_type: 'refresh_token',
        client_id: process.env.JIRA_CLIENT_ID,
        client_secret: process.env.JIRA_CLIENT_SECRET,
        refresh_token: refreshToken,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    
    return response.data;
  }
  
  static async getCloudId(accessToken: string): Promise<string> {
    const response = await axios.get(
      `${JIRA_API}/oauth/token/accessible-resources`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      }
    );
    
    if (!response.data.length) {
      throw new Error('No accessible Jira sites found');
    }
    
    // Return the first cloud ID (most users have one site)
    return response.data[0].id;
  }
  
  static async getIssue(accessToken: string, cloudId: string, issueKey: string) {
    try {
      const response = await axios.get(
        `${JIRA_API}/ex/jira/${cloudId}/rest/api/3/issue/${issueKey}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
          },
          params: {
            fields: 'summary,status,assignee,priority,issuetype,description,created,updated',
          },
        }
      );
      
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        logger.warn(`Jira issue not found: ${issueKey}`);
        return null;
      }
      throw error;
    }
  }
  
  static async searchIssues(
    accessToken: string,
    cloudId: string,
    jql: string,
    maxResults = 10
  ) {
    const response = await axios.post(
      `${JIRA_API}/ex/jira/${cloudId}/rest/api/3/search`,
      {
        jql,
        maxResults,
        fields: ['summary', 'status', 'assignee', 'priority', 'issuetype'],
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      }
    );
    
    return response.data.issues;
  }
  
  static async getIssueComments(
    accessToken: string,
    cloudId: string,
    issueKey: string
  ) {
    const response = await axios.get(
      `${JIRA_API}/ex/jira/${cloudId}/rest/api/3/issue/${issueKey}/comment`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      }
    );
    
    return response.data.comments;
  }
}
