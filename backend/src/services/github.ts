import axios from 'axios';
import { logger } from '../utils/logger.js';

const GITHUB_API = 'https://api.github.com';
const GITHUB_OAUTH = 'https://github.com/login/oauth';

export class GitHubService {
  static async exchangeCodeForToken(code: string) {
    const response = await axios.post(
      `${GITHUB_OAUTH}/access_token`,
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      {
        headers: {
          Accept: 'application/json',
        },
      }
    );
    
    if (response.data.error) {
      throw new Error(response.data.error_description || response.data.error);
    }
    
    return response.data;
  }
  
  static async getUserInfo(accessToken: string) {
    const [userResponse, emailsResponse] = await Promise.all([
      axios.get(`${GITHUB_API}/user`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      axios.get(`${GITHUB_API}/user/emails`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    ]);
    
    const primaryEmail = emailsResponse.data.find((e: any) => e.primary)?.email 
      || emailsResponse.data[0]?.email;
    
    return {
      ...userResponse.data,
      email: primaryEmail,
    };
  }
  
  static async getPullRequest(
    accessToken: string,
    owner: string,
    repo: string,
    prNumber: number
  ) {
    const response = await axios.get(
      `${GITHUB_API}/repos/${owner}/${repo}/pulls/${prNumber}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    
    return response.data;
  }
  
  static async getPullRequestFiles(
    accessToken: string,
    owner: string,
    repo: string,
    prNumber: number
  ) {
    const response = await axios.get(
      `${GITHUB_API}/repos/${owner}/${repo}/pulls/${prNumber}/files`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { per_page: 100 },
      }
    );
    
    return response.data;
  }
  
  static async getPullRequestCommits(
    accessToken: string,
    owner: string,
    repo: string,
    prNumber: number
  ) {
    const response = await axios.get(
      `${GITHUB_API}/repos/${owner}/${repo}/pulls/${prNumber}/commits`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { per_page: 100 },
      }
    );
    
    return response.data;
  }
  
  static async getPullRequestReviews(
    accessToken: string,
    owner: string,
    repo: string,
    prNumber: number
  ) {
    const response = await axios.get(
      `${GITHUB_API}/repos/${owner}/${repo}/pulls/${prNumber}/reviews`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    
    return response.data;
  }
  
  static async getSuggestedReviewers(
    accessToken: string,
    owner: string,
    repo: string,
    filesChanged: any[]
  ) {
    try {
      // Get contributors who have touched these files
      const reviewers = new Map<string, { count: number; avatar: string }>();
      
      // Get file blame/contributors for each changed file (limited to first 5)
      const filesToCheck = filesChanged.slice(0, 5);
      
      for (const file of filesToCheck) {
        try {
          const response = await axios.get(
            `${GITHUB_API}/repos/${owner}/${repo}/commits`,
            {
              headers: { Authorization: `Bearer ${accessToken}` },
              params: { path: file.filename, per_page: 10 },
            }
          );
          
          for (const commit of response.data) {
            if (commit.author) {
              const existing = reviewers.get(commit.author.login);
              reviewers.set(commit.author.login, {
                count: (existing?.count || 0) + 1,
                avatar: commit.author.avatar_url,
              });
            }
          }
        } catch (err) {
          // Skip files that can't be checked
        }
      }
      
      // Convert to array and sort by contribution count
      const suggestions = Array.from(reviewers.entries())
        .map(([login, data]) => ({
          login,
          avatarUrl: data.avatar,
          contributions: data.count,
          expertise: getExpertiseFromFiles(filesChanged, login),
        }))
        .sort((a, b) => b.contributions - a.contributions)
        .slice(0, 5);
      
      return suggestions;
    } catch (error) {
      logger.error('Error getting suggested reviewers:', error);
      return [];
    }
  }
  
  static async getRepositoryContributors(
    accessToken: string,
    owner: string,
    repo: string
  ) {
    const response = await axios.get(
      `${GITHUB_API}/repos/${owner}/${repo}/contributors`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { per_page: 20 },
      }
    );
    
    return response.data;
  }
}

function getExpertiseFromFiles(files: any[], username: string): string[] {
  const extensions = new Set<string>();
  
  for (const file of files) {
    const ext = file.filename.split('.').pop();
    if (ext) {
      extensions.add(ext);
    }
  }
  
  const expertise: string[] = [];
  
  if (extensions.has('ts') || extensions.has('tsx')) expertise.push('TypeScript');
  if (extensions.has('js') || extensions.has('jsx')) expertise.push('JavaScript');
  if (extensions.has('py')) expertise.push('Python');
  if (extensions.has('go')) expertise.push('Go');
  if (extensions.has('rs')) expertise.push('Rust');
  if (extensions.has('java')) expertise.push('Java');
  if (extensions.has('css') || extensions.has('scss')) expertise.push('CSS');
  if (extensions.has('sql')) expertise.push('SQL');
  
  return expertise.slice(0, 3);
}
