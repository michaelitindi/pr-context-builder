import axios from 'axios';
import { logger } from '../utils/logger.js';

const LINEAR_API = 'https://api.linear.app/graphql';
const LINEAR_OAUTH = 'https://api.linear.app/oauth';

export class LinearService {
  static async exchangeCodeForToken(code: string) {
    const response = await axios.post(
      `${LINEAR_OAUTH}/token`,
      {
        grant_type: 'authorization_code',
        client_id: process.env.LINEAR_CLIENT_ID,
        client_secret: process.env.LINEAR_CLIENT_SECRET,
        code,
        redirect_uri: process.env.LINEAR_CALLBACK_URL,
      },
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    
    return response.data;
  }
  
  static async getIssue(accessToken: string, issueId: string) {
    const query = `
      query Issue($id: String!) {
        issue(id: $id) {
          id
          identifier
          title
          description
          priority
          priorityLabel
          url
          state {
            id
            name
            color
            type
          }
          assignee {
            id
            name
            email
            avatarUrl
          }
          team {
            id
            name
            key
          }
          labels {
            nodes {
              id
              name
              color
            }
          }
          createdAt
          updatedAt
        }
      }
    `;
    
    try {
      const response = await axios.post(
        LINEAR_API,
        {
          query,
          variables: { id: issueId },
        },
        {
          headers: {
            Authorization: accessToken,
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (response.data.errors) {
        logger.warn('Linear GraphQL errors:', response.data.errors);
        return null;
      }
      
      return response.data.data?.issue;
    } catch (error) {
      logger.error('Error fetching Linear issue:', error);
      return null;
    }
  }
  
  static async searchIssues(accessToken: string, searchTerm: string, limit = 10) {
    const query = `
      query SearchIssues($term: String!, $first: Int!) {
        issueSearch(term: $term, first: $first) {
          nodes {
            id
            identifier
            title
            state {
              name
              color
            }
            assignee {
              name
              avatarUrl
            }
            url
          }
        }
      }
    `;
    
    try {
      const response = await axios.post(
        LINEAR_API,
        {
          query,
          variables: { term: searchTerm, first: limit },
        },
        {
          headers: {
            Authorization: accessToken,
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (response.data.errors) {
        logger.warn('Linear search errors:', response.data.errors);
        return [];
      }
      
      return response.data.data?.issueSearch?.nodes || [];
    } catch (error) {
      logger.error('Error searching Linear:', error);
      return [];
    }
  }
  
  static async getViewer(accessToken: string) {
    const query = `
      query Viewer {
        viewer {
          id
          name
          email
          avatarUrl
        }
      }
    `;
    
    const response = await axios.post(
      LINEAR_API,
      { query },
      {
        headers: {
          Authorization: accessToken,
          'Content-Type': 'application/json',
        },
      }
    );
    
    return response.data.data?.viewer;
  }
}
