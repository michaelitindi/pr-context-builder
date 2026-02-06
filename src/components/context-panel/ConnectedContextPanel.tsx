/**
 * Connected Context Panel
 * This component wraps the ContextPanel with real API hooks
 * to fetch data from the backend instead of using mock data
 */

import { useState, useEffect } from 'react';
import { ContextPanel } from './ContextPanel';
import { AuthenticationModal } from './AuthenticationModal';
import { SettingsPanel } from './SettingsPanel';
import { 
  useAuth, 
  useConnections, 
  useSettings, 
  usePRContext 
} from '@/lib/api-hooks';
import type { 
  PRContext as APIPRContext, 
  Connection,
  UserSettings as APIUserSettings 
} from '@/lib/api-client';
import type { PRContext, AuthState, UserSettings, JiraTicket, SlackThread, FileChange, SuggestedReviewer, RiskAssessment, AISummary } from '@/types/context';

interface ConnectedContextPanelProps {
  owner: string;
  repo: string;
  prNumber: number;
  onClose?: () => void;
}

// Transform API response to component types
function transformPRContext(apiContext: APIPRContext | null): PRContext {
  if (!apiContext) {
    return {
      repository: '',
      prNumber: 0,
      prTitle: '',
      isLoading: true,
      aiSummary: null,
      jiraTicket: null,
      slackThreads: [],
      fileChanges: [],
      suggestedReviewers: [],
      riskAssessment: {
        level: 'low',
        score: 0,
        reasons: [],
      },
    };
  }

  // Transform Jira ticket
  const jiraTicket: JiraTicket | null = apiContext.jiraTickets[0] 
    ? {
        key: apiContext.jiraTickets[0].key,
        summary: apiContext.jiraTickets[0].summary,
        status: apiContext.jiraTickets[0].status,
        statusCategory: apiContext.jiraTickets[0].statusCategory,
        assignee: apiContext.jiraTickets[0].assignee,
        priority: apiContext.jiraTickets[0].priority,
        type: apiContext.jiraTickets[0].type,
        description: apiContext.jiraTickets[0].description,
        url: apiContext.jiraTickets[0].url,
      }
    : null;

  // Transform Slack threads
  const slackThreads: SlackThread[] = apiContext.slackThreads.map(thread => ({
    channelName: thread.channel,
    url: thread.permalink,
    messages: [{
      author: {
        name: thread.user,
        avatarUrl: '',
      },
      content: thread.text,
      timestamp: thread.timestamp,
    }],
    replyCount: thread.replyCount,
  }));

  // Transform file changes
  const fileChanges: FileChange[] = apiContext.filesChanged.map(file => ({
    path: file.filename,
    additions: file.additions,
    deletions: file.deletions,
    complexity: Math.min(Math.round((file.additions + file.deletions) / 20), 10),
  }));

  // Transform suggested reviewers
  const suggestedReviewers: SuggestedReviewer[] = apiContext.suggestedReviewers.map((reviewer, idx) => ({
    id: `reviewer-${idx}`,
    name: reviewer.login,
    username: reviewer.login,
    avatarUrl: reviewer.avatarUrl,
    expertise: reviewer.expertise,
    codeOwnership: Math.min(reviewer.contributions * 10, 100),
  }));

  // Transform risk assessment
  const riskAssessment: RiskAssessment = {
    level: apiContext.riskAnalysis.level,
    score: apiContext.riskAnalysis.score,
    reasons: apiContext.riskAnalysis.factors.map(f => ({
      type: f.type as RiskAssessment['reasons'][0]['type'],
      severity: f.severity,
      description: f.description,
      file: f.file,
    })),
  };

  // Transform AI summary
  const aiSummary: AISummary | null = apiContext.aiSummary 
    ? {
        content: apiContext.aiSummary.summary,
        generatedAt: apiContext.fetchedAt,
        keyChanges: apiContext.aiSummary.keyChanges,
        suggestedFocus: apiContext.aiSummary.suggestedFocus,
      }
    : null;

  return {
    repository: `${apiContext.pr.author.login}/${apiContext.pr.title.split('/')[0]}`,
    prNumber: apiContext.pr.number,
    prTitle: apiContext.pr.title,
    isLoading: false,
    aiSummary,
    jiraTicket,
    slackThreads,
    fileChanges,
    suggestedReviewers,
    riskAssessment,
  };
}

function transformConnections(connections: Connection[]): AuthState['connectedServices'] {
  const result = {
    github: false,
    jira: false,
    slack: false,
    linear: false,
  };
  
  connections.forEach(conn => {
    if (conn.provider in result) {
      result[conn.provider as keyof typeof result] = conn.connected;
    }
  });
  
  return result;
}

function transformSettings(apiSettings: APIUserSettings | null): UserSettings {
  if (!apiSettings) {
    return {
      notificationsEnabled: true,
      enabledSources: {
        jira: true,
        slack: true,
        linear: false,
      },
      autoRefresh: true,
    };
  }
  
  return {
    notificationsEnabled: apiSettings.notificationsEnabled,
    enabledSources: {
      jira: apiSettings.contextSources.includes('jira'),
      slack: apiSettings.contextSources.includes('slack'),
      linear: apiSettings.contextSources.includes('linear'),
    },
    autoRefresh: apiSettings.autoRefreshEnabled,
  };
}

export function ConnectedContextPanel({
  owner,
  repo,
  prNumber,
  onClose,
}: ConnectedContextPanelProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  
  const { user, isAuthenticated, loading: authLoading, loginWithGitHub } = useAuth();
  const { connections, connectProvider, disconnectProvider } = useConnections();
  const { settings, updateSettings } = useSettings();
  const { context: apiContext, loading: contextLoading, error: contextError, refresh } = usePRContext(owner, repo, prNumber);

  // Show auth modal if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setShowAuth(true);
    }
  }, [authLoading, isAuthenticated]);

  // Handle notifications toggle
  const handleToggleNotifications = async () => {
    if (settings) {
      await updateSettings({ notificationsEnabled: !settings.notificationsEnabled });
    }
  };

  // Transform API data to component props
  const prContext = transformPRContext(apiContext);
  const transformedSettings = transformSettings(settings);
  
  const authState: AuthState = {
    isAuthenticated,
    connectedServices: transformConnections(connections),
  };

  // Add loading/error state to context
  const contextWithState: PRContext = {
    ...prContext,
    isLoading: contextLoading || authLoading,
    error: contextError || null,
    repository: `${owner}/${repo}`,
    prNumber,
  };

  // Show authentication modal
  if (showAuth && !isAuthenticated) {
    return (
      <AuthenticationModal
        isOpen={true}
        onClose={() => setShowAuth(false)}
        connectedServices={authState.connectedServices}
        onConnect={async (serviceId: string) => {
          if (serviceId === 'github') {
            loginWithGitHub();
          } else {
            connectProvider(serviceId as 'jira' | 'slack' | 'linear');
          }
        }}
      />
    );
  }

  // Show settings panel
  if (showSettings) {
    return (
      <SettingsPanel
        isOpen={true}
        onClose={() => setShowSettings(false)}
        authState={authState}
        settings={transformedSettings}
        onUpdateSettings={(updates) => {
          // Convert UserSettings updates to API format
          const apiUpdates: Record<string, unknown> = {};
          if (updates.notificationsEnabled !== undefined) {
            apiUpdates.notificationsEnabled = updates.notificationsEnabled;
          }
          if (updates.autoRefresh !== undefined) {
            apiUpdates.autoRefreshEnabled = updates.autoRefresh;
          }
          if (updates.enabledSources !== undefined) {
            const sources: string[] = ['github'];
            if (updates.enabledSources.jira) sources.push('jira');
            if (updates.enabledSources.slack) sources.push('slack');
            if (updates.enabledSources.linear) sources.push('linear');
            apiUpdates.contextSources = sources;
          }
          updateSettings(apiUpdates as Parameters<typeof updateSettings>[0]);
        }}
        onDisconnectService={disconnectProvider}
        onConnectService={(serviceId: string) => {
          connectProvider(serviceId as 'jira' | 'slack' | 'linear');
        }}
      />
    );
  }

  return (
    <ContextPanel
      context={contextWithState}
      authState={authState}
      settings={transformedSettings}
      onClose={onClose}
      onRefresh={refresh}
      onOpenSettings={() => setShowSettings(true)}
      onToggleNotifications={handleToggleNotifications}
    />
  );
}
