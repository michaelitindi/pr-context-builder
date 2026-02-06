import type {
  PRContext,
  JiraTicket,
  SlackThread,
  AISummary,
  RiskAssessment,
  FileChange,
  SuggestedReviewer,
  AuthState,
  UserSettings,
} from '@/types/context';

export const mockJiraTicket: JiraTicket = {
  id: '12345',
  key: 'PROJ-1234',
  summary: 'Implement user authentication flow with OAuth 2.0',
  status: 'In Progress',
  assignee: {
    name: 'Sarah Chen',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&q=80',
  },
  acceptanceCriteria: [
    'User can authenticate via GitHub OAuth',
    'JWT tokens are properly stored and refreshed',
    'Session persists across browser refreshes',
    'Logout clears all stored credentials',
  ],
  url: 'https://jira.example.com/browse/PROJ-1234',
  statusCategory: 'In Progress',
};

export const mockSlackThreads: SlackThread[] = [
  {
    id: 'thread-1',
    channelName: '#engineering',
    messages: [
      {
        id: 'msg-1',
        author: {
          name: 'Alex Rivera',
          avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&q=80',
        },
        content: 'Hey team, we need to finalize the auth flow before the sprint ends. Any blockers?',
        timestamp: '2024-01-15T10:30:00Z',
      },
      {
        id: 'msg-2',
        author: {
          name: 'Sarah Chen',
          avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&q=80',
        },
        content: 'Working on the token refresh logic now. Should have the PR up by EOD.',
        timestamp: '2024-01-15T10:45:00Z',
      },
      {
        id: 'msg-3',
        author: {
          name: 'Marcus Johnson',
          avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&q=80',
        },
        content: 'Make sure to add tests for the edge cases we discussed yesterday.',
        timestamp: '2024-01-15T11:00:00Z',
      },
    ],
    url: 'https://slack.com/archives/C01234567/p1705312200',
  },
];

export const mockAISummary: AISummary = {
  content: 'This PR implements OAuth 2.0 authentication flow with GitHub as the identity provider. It adds JWT token management, secure credential storage, and automatic token refresh. The changes affect the authentication middleware and user session handling.',
  generatedAt: '2024-01-15T14:00:00Z',
};

export const mockRiskAssessment: RiskAssessment = {
  level: 'medium',
  score: 65,
  reasons: [
    {
      type: 'security',
      description: 'Changes to authentication logic require careful review',
      severity: 'medium',
    },
    {
      type: 'tests',
      description: 'Test coverage for new auth endpoints is at 78%',
      severity: 'low',
    },
    {
      type: 'complexity',
      description: 'Token refresh mechanism has cyclomatic complexity of 8',
      severity: 'medium',
    },
  ],
};

export const mockFileChanges: FileChange[] = [
  { path: 'src/auth/oauth.ts', additions: 145, deletions: 12, complexity: 8 },
  { path: 'src/auth/tokens.ts', additions: 89, deletions: 5, complexity: 6 },
  { path: 'src/middleware/auth.ts', additions: 67, deletions: 23, complexity: 5 },
  { path: 'src/hooks/useAuth.ts', additions: 45, deletions: 8, complexity: 3 },
  { path: 'src/api/session.ts', additions: 34, deletions: 0, complexity: 2 },
  { path: 'src/types/auth.ts', additions: 28, deletions: 0, complexity: 1 },
];

export const mockSuggestedReviewers: SuggestedReviewer[] = [
  {
    id: 'user-1',
    name: 'Marcus Johnson',
    username: 'marcusj',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&q=80',
    expertise: ['Security', 'Auth'],
    codeOwnership: 45,
  },
  {
    id: 'user-2',
    name: 'Emily Zhang',
    username: 'emilyzhang',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&q=80',
    expertise: ['React', 'Hooks'],
    codeOwnership: 30,
  },
  {
    id: 'user-3',
    name: 'David Park',
    username: 'davidp',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&q=80',
    expertise: ['API', 'Testing'],
    codeOwnership: 25,
  },
];

export const mockPRContext: PRContext = {
  prNumber: 1234,
  prTitle: 'feat(auth): implement OAuth 2.0 authentication flow',
  repository: 'acme/web-app',
  jiraTicket: mockJiraTicket,
  slackThreads: mockSlackThreads,
  aiSummary: mockAISummary,
  riskAssessment: mockRiskAssessment,
  fileChanges: mockFileChanges,
  suggestedReviewers: mockSuggestedReviewers,
  isLoading: false,
};

export const mockAuthState: AuthState = {
  isAuthenticated: true,
  connectedServices: {
    github: true,
    jira: true,
    slack: true,
    linear: false,
  },
};

export const mockUserSettings: UserSettings = {
  notificationsEnabled: false,
  enabledSources: {
    jira: true,
    slack: true,
    linear: false,
  },
  autoRefresh: true,
};
