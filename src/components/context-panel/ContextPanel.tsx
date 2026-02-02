import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Settings,
  Bell,
  BellOff,
  RefreshCw,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import type { PRContext, AuthState, UserSettings } from '@/types/context';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { JiraTicketCard } from './JiraTicketCard';
import { SlackThreadDigest } from './SlackThreadDigest';
import { AISummaryBlock } from './AISummaryBlock';
import { RiskScoreBadge } from './RiskScoreBadge';
import { FileChangeHeatmap } from './FileChangeHeatmap';
import { ReviewerSuggestionChips } from './ReviewerSuggestionChips';
import { ContextPanelSkeleton } from './ContextPanelSkeleton';
import { cn } from '@/lib/utils';

// GitHub Icon
const GitHubIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

interface ContextPanelProps {
  context: PRContext;
  authState: AuthState;
  settings: UserSettings;
  onClose?: () => void;
  onRefresh?: () => void;
  onOpenSettings?: () => void;
  onToggleNotifications?: () => void;
}

export function ContextPanel({
  context,
  authState,
  settings,
  onClose,
  onRefresh,
  onOpenSettings,
  onToggleNotifications,
}: ContextPanelProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    onRefresh?.();
    // Simulate refresh delay
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  if (context.isLoading) {
    return (
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-[380px] h-full bg-[#161B22] border-l border-[#30363D] flex flex-col"
      >
        <ContextPanelSkeleton />
      </motion.div>
    );
  }

  if (context.error) {
    return (
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-[380px] h-full bg-[#161B22] border-l border-[#30363D] flex flex-col"
      >
        <div className="p-4 flex flex-col items-center justify-center h-full text-center">
          <AlertCircle className="w-12 h-12 text-[#F85149] mb-4" />
          <h3 className="text-lg font-medium text-[#C9D1D9] mb-2">
            Failed to load context
          </h3>
          <p className="text-sm text-[#8B949E] mb-4">{context.error}</p>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="border-[#30363D] text-[#C9D1D9] hover:bg-[#1C2128]"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="w-[380px] h-full bg-[#161B22] border-l border-[#30363D] flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#30363D]">
        <div className="flex items-center gap-2">
          <GitHubIcon />
          <span className="text-sm font-semibold text-[#C9D1D9]">
            PR Context
          </span>
        </div>
        <div className="flex items-center gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#1C2128]"
                  onClick={onToggleNotifications}
                >
                  {settings.notificationsEnabled ? (
                    <Bell className="w-4 h-4" />
                  ) : (
                    <BellOff className="w-4 h-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-[#161B22] border-[#30363D]">
                <p className="text-xs">
                  {settings.notificationsEnabled
                    ? 'Disable notifications'
                    : 'Enable notifications'}
                </p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#1C2128]"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                >
                  <RefreshCw
                    className={cn('w-4 h-4', isRefreshing && 'animate-spin')}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-[#161B22] border-[#30363D]">
                <p className="text-xs">Refresh context</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#1C2128]"
                  onClick={onOpenSettings}
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-[#161B22] border-[#30363D]">
                <p className="text-xs">Settings</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#1C2128]"
                  onClick={onClose}
                >
                  <X className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-[#161B22] border-[#30363D]">
                <p className="text-xs">Close panel</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* PR Info */}
      <div className="px-4 py-3 border-b border-[#30363D]">
        <div className="flex items-center gap-2 text-xs text-[#8B949E] mb-1">
          <span className="font-mono">{context.repository}</span>
          <span>•</span>
          <a
            href={`https://github.com/${context.repository}/pull/${context.prNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[#58A6FF] hover:underline"
          >
            #{context.prNumber}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <h2 className="text-sm font-medium text-[#C9D1D9] leading-tight">
          {context.prTitle}
        </h2>
      </div>

      {/* Scrollable Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* AI Summary */}
          {context.aiSummary && (
            <AISummaryBlock summary={context.aiSummary} />
          )}

          {/* Risk Assessment */}
          <RiskScoreBadge assessment={context.riskAssessment} />

          {/* Jira Ticket */}
          {context.jiraTicket && authState.connectedServices.jira && (
            <JiraTicketCard ticket={context.jiraTicket} />
          )}

          {/* Slack Threads */}
          {context.slackThreads.length > 0 && authState.connectedServices.slack && (
            <SlackThreadDigest threads={context.slackThreads} />
          )}

          {/* File Changes */}
          <FileChangeHeatmap files={context.fileChanges} />

          {/* Suggested Reviewers */}
          <ReviewerSuggestionChips reviewers={context.suggestedReviewers} />
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[#30363D] bg-[#0D1117]">
        <div className="flex items-center justify-between text-[10px] text-[#8B949E]">
          <span>PR Review Context Builder</span>
          <div className="flex items-center gap-2">
            {authState.connectedServices.github && (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]" />
                GitHub
              </span>
            )}
            {authState.connectedServices.jira && (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]" />
                Jira
              </span>
            )}
            {authState.connectedServices.slack && (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]" />
                Slack
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
