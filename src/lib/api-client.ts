/**
 * API Client for PR Context Builder Backend
 * Handles all communication with the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Token management
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('pr_context_token', token);
  } else {
    localStorage.removeItem('pr_context_token');
  }
}

export function getAuthToken(): string | null {
  if (!authToken) {
    authToken = localStorage.getItem('pr_context_token');
  }
  return authToken;
}

// API Request helper
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new APIError(error.error || 'Request failed', response.status);
  }

  return response.json();
}

export class APIError extends Error {
  constructor(message: string, public statusCode: number) {
    super(message);
    this.name = 'APIError';
  }
}

// Types
export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Connection {
  provider: string;
  connected: boolean;
  scope: string | null;
  metadata: Record<string, any> | null;
  connectedAt: string | null;
}

export interface UserSettings {
  notificationsEnabled: boolean;
  autoRefreshEnabled: boolean;
  autoRefreshInterval: number;
  contextSources: string[];
  theme: 'light' | 'dark' | 'system';
}

export interface PRContext {
  pr: {
    number: number;
    title: string;
    body: string;
    state: string;
    author: {
      login: string;
      avatarUrl: string;
    };
    createdAt: string;
    updatedAt: string;
    additions: number;
    deletions: number;
    changedFiles: number;
  };
  filesChanged: {
    filename: string;
    status: string;
    additions: number;
    deletions: number;
    patch?: string;
  }[];
  jiraTickets: JiraTicket[];
  linearIssues: LinearIssue[];
  slackThreads: SlackThread[];
  riskAnalysis: RiskAnalysis;
  aiSummary: AISummary | null;
  suggestedReviewers: SuggestedReviewer[];
  fetchedAt: string;
}

export interface JiraTicket {
  key: string;
  summary: string;
  status: string;
  statusCategory: string;
  assignee: {
    name: string;
    avatarUrl: string;
  } | null;
  priority: string;
  type: string;
  description: string;
  url: string;
}

export interface LinearIssue {
  id: string;
  identifier: string;
  title: string;
  state: string;
  assignee: {
    name: string;
    avatarUrl: string;
  } | null;
  priority: number;
  url: string;
}

export interface SlackThread {
  channel: string;
  permalink: string;
  text: string;
  user: string;
  timestamp: string;
  replyCount: number;
}

export interface RiskAnalysis {
  level: 'low' | 'medium' | 'high';
  score: number;
  factors: RiskFactor[];
  recommendations: string[];
}

export interface RiskFactor {
  type: 'security' | 'complexity' | 'testing' | 'breaking' | 'performance';
  severity: 'low' | 'medium' | 'high';
  description: string;
  file?: string;
}

export interface AISummary {
  summary: string;
  keyChanges: string[];
  suggestedFocus: string[];
}

export interface SuggestedReviewer {
  login: string;
  avatarUrl: string;
  contributions: number;
  expertise: string[];
}

// Auth API
export const authAPI = {
  getGitHubAuthUrl: async (): Promise<{ url: string }> => {
    return apiRequest('/api/auth/github');
  },

  handleGitHubCallback: async (code: string): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/api/auth/github/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    setAuthToken(response.token);
    return response;
  },

  getJiraAuthUrl: async (): Promise<{ url: string }> => {
    return apiRequest('/api/auth/jira');
  },

  handleJiraCallback: async (code: string): Promise<{ success: boolean; provider: string }> => {
    return apiRequest('/api/auth/jira/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  getSlackAuthUrl: async (): Promise<{ url: string }> => {
    return apiRequest('/api/auth/slack');
  },

  handleSlackCallback: async (code: string): Promise<{ success: boolean; provider: string }> => {
    return apiRequest('/api/auth/slack/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  getLinearAuthUrl: async (): Promise<{ url: string }> => {
    return apiRequest('/api/auth/linear');
  },

  handleLinearCallback: async (code: string): Promise<{ success: boolean; provider: string }> => {
    return apiRequest('/api/auth/linear/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  getCurrentUser: async (): Promise<User> => {
    return apiRequest('/api/auth/me');
  },

  getConnections: async (): Promise<Connection[]> => {
    return apiRequest('/api/auth/connections');
  },

  disconnectProvider: async (provider: string): Promise<{ success: boolean }> => {
    return apiRequest(`/api/auth/connections/${provider}`, {
      method: 'DELETE',
    });
  },

  logout: () => {
    setAuthToken(null);
  },
};

// Context API
export const contextAPI = {
  getPRContext: async (
    owner: string,
    repo: string,
    prNumber: number,
    forceRefresh = false
  ): Promise<PRContext> => {
    return apiRequest('/api/context/pr', {
      method: 'POST',
      body: JSON.stringify({ owner, repo, prNumber, forceRefresh }),
    });
  },

  submitFeedback: async (
    owner: string,
    repo: string,
    prNumber: number,
    rating: number,
    comment?: string
  ): Promise<{ success: boolean }> => {
    return apiRequest('/api/context/feedback', {
      method: 'POST',
      body: JSON.stringify({ owner, repo, prNumber, rating, comment }),
    });
  },
};

// Settings API
export const settingsAPI = {
  getSettings: async (): Promise<UserSettings> => {
    return apiRequest('/api/settings');
  },

  updateSettings: async (settings: Partial<UserSettings>): Promise<UserSettings> => {
    return apiRequest('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings),
    });
  },
};

// Health check
export const healthAPI = {
  check: async (): Promise<{ status: string; timestamp: string }> => {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.json();
  },
};
