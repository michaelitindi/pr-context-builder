/**
 * Connected Context Panel
 * This component wraps the ContextPanel with real API hooks
 * to fetch data from the backend instead of using mock data
 */

import { useState, useEffect } from 'react';
import { ContextPanel } from './ContextPanel';
import { ContextPanelSkeleton } from './ContextPanelSkeleton';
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
        factors: [],
      },
    };
  }

  // Transform Jira ticket
  const jiraTicket: JiraTicket | null = apiContext.jiraTickets[0] 
    ? {
        key: apiContext.jiraTickets[0].key,
        summary: apiContext.jiraTickets[0].summary,
        status: apiContext.jiraTickets[0].status,
        statusCategory: apiContext.jiraTickets[0].statusCategory as 'To Do' | 'In Progress' | 'Done',
        assignee: apiContext.jiraTickets[0].assignee,
        priority: apiContext.jiraTickets[0].priority as 'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest',
        type: apiContext.jiraTickets[0].type,
        description: apiContext.jiraTickets[0].description,
        url: apiContext.jiraTickets[0].url,
      }
    : null;

  // Transform Slack threads
  const slackThreads: SlackThread[] = apiContext.slackThreads.map(thread => ({
    channel: thread.channel,
    channelId: thread.channel,
    permalink: thread.permalink,
    messages: [{
      user: {
        name: thread.user,
        avatarUrl: '',
      },
      text: thread.text,
      timestamp: thread.timestamp,
    }],
    replyCount: thread.replyCount,
  }));

  // Transform file changes
  const fileChanges: FileChange[] = apiContext.filesChanged.map(file => ({
    filename: file.filename,
    status: file.status as 'added' | 'modified' | 'deleted' | 'renamed',
    additions: file.additions,
    deletions: file.deletions,
    patch: file.patch,
  }));

  // Transform suggested reviewers
  const suggestedReviewers: SuggestedReviewer[] = apiContext.suggestedReviewers.map(reviewer => ({
    login: reviewer.login,
    avatarUrl: reviewer.avatarUrl,
    expertise: reviewer.expertise,
    reason: `${reviewer.contributions} contributions to modified files`,
  }));

  // Transform risk assessment
  const riskAssessment: RiskAssessment = {
    level: apiContext.riskAnalysis.level,
    score: apiContext.riskAnalysis.score,
    factors: apiContext.riskAnalysis.factors.map(f => ({
      type: f.type,
      severity: f.severity,
      description: f.description,
      file: f.file,
    })),
  };

  // Transform AI summary
  const aiSummary: AISummary | null = apiContext.aiSummary 
    ? {
        summary: apiContext.aiSummary.summary,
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

function transformSettings(settings: APIUserSettings | null): UserSettings {
  if (!settings) {
    return {
      notificationsEnabled: true,
      autoRefreshEnabled: true,
      autoRefreshInterval: 300,
      contextSources: ['github', 'jira', 'slack'],
      theme: 'dark',
    };
  }
  
  return {
    notificationsEnabled: settings.notificationsEnabled,
    autoRefreshEnabled: settings.autoRefreshEnabled,
    autoRefreshInterval: settings.autoRefreshInterval,
    contextSources: settings.contextSources,
    theme: settings.theme,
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
  
  const { user, isAuthenticated, loading: authLoading, loginWithGitHub, logout } = useAuth();
  const { connections, loading: connectionsLoading, connectProvider, disconnectProvider } = useConnections();
  const { settings, loading: settingsLoading, updateSettings } = useSettings();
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
    user: user ? {
      id: user.id,
      name: user.name || '',
      email: user.email,
      avatarUrl: user.avatarUrl || '',
    } : null,
    connectedServices: transformConnections(connections),
  };

  // Add loading/error state to context
  const contextWithState: PRContext = {
    ...prContext,
    isLoading: contextLoading || authLoading,
    error: contextError || undefined,
    repository: `${owner}/${repo}`,
    prNumber,
  };

  // Show authentication modal
  if (showAuth && !isAuthenticated) {
    return (
      <AuthenticationModal
        onGitHubConnect={loginWithGitHub}
        connectedServices={authState.connectedServices}
        onJiraConnect={() => connectProvider('jira')}
        onSlackConnect={() => connectProvider('slack')}
        onLinearConnect={() => connectProvider('linear')}
      />
    );
  }

  // Show settings panel
  if (showSettings) {
    return (
      <SettingsPanel
        settings={transformedSettings}
        connectedServices={authState.connectedServices}
        onClose={() => setShowSettings(false)}
        onUpdateSettings={updateSettings}
        onConnectService={connectProvider}
        onDisconnectService={disconnectProvider}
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
