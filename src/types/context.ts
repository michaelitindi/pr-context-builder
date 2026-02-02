// Types for the PR Review Context Builder

export type RiskLevel = 'low' | 'medium' | 'high';

export interface JiraTicket {
  id: string;
  key: string;
  summary: string;
  status: string;
  assignee: {
    name: string;
    avatarUrl: string;
  };
  acceptanceCriteria: string[];
  url: string;
}

export interface SlackThread {
  id: string;
  channelName: string;
  messages: SlackMessage[];
  url: string;
}

export interface SlackMessage {
  id: string;
  author: {
    name: string;
    avatarUrl: string;
  };
  content: string;
  timestamp: string;
}

export interface AISummary {
  content: string;
  generatedAt: string;
}

export interface RiskAssessment {
  level: RiskLevel;
  score: number;
  reasons: RiskReason[];
}

export interface RiskReason {
  type: 'security' | 'complexity' | 'tests' | 'breaking';
  description: string;
  severity: RiskLevel;
}

export interface FileChange {
  path: string;
  additions: number;
  deletions: number;
  complexity: number;
}

export interface SuggestedReviewer {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  expertise: string[];
  codeOwnership: number; // percentage
}

export interface PRContext {
  prNumber: number;
  prTitle: string;
  repository: string;
  jiraTicket: JiraTicket | null;
  slackThreads: SlackThread[];
  aiSummary: AISummary | null;
  riskAssessment: RiskAssessment;
  fileChanges: FileChange[];
  suggestedReviewers: SuggestedReviewer[];
  isLoading: boolean;
  error: string | null;
}

export interface AuthState {
  isAuthenticated: boolean;
  connectedServices: {
    github: boolean;
    jira: boolean;
    slack: boolean;
    linear: boolean;
  };
}

export interface UserSettings {
  notificationsEnabled: boolean;
  enabledSources: {
    jira: boolean;
    slack: boolean;
    linear: boolean;
  };
  autoRefresh: boolean;
}
