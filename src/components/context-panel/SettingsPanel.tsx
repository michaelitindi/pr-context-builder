import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, BellOff, Link, Unlink, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { AuthState, UserSettings } from '@/types/context';
import { cn } from '@/lib/utils';

// Service icons
const GitHubIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const JiraIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L3 11L7.5 15.5L12 11L16.5 15.5L21 11L12 2Z" fill="#2684FF" />
    <path d="M7.5 15.5L12 20L16.5 15.5L12 11L7.5 15.5Z" fill="#2684FF" />
  </svg>
);

const SlackIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
    <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" fill="#E01E5A" />
    <path d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" fill="#36C5F0" />
    <path d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.687 8.834a2.528 2.528 0 0 1-2.521 2.521 2.527 2.527 0 0 1-2.521-2.521V2.522A2.527 2.527 0 0 1 15.166 0a2.528 2.528 0 0 1 2.521 2.522v6.312z" fill="#2EB67D" />
    <path d="M15.166 18.956a2.528 2.528 0 0 1 2.521 2.522A2.528 2.528 0 0 1 15.166 24a2.527 2.527 0 0 1-2.521-2.522v-2.522h2.521zM15.166 17.687a2.527 2.527 0 0 1-2.521-2.521 2.526 2.526 0 0 1 2.521-2.521h6.312A2.527 2.527 0 0 1 24 15.166a2.528 2.528 0 0 1-2.522 2.521h-6.312z" fill="#ECB22E" />
  </svg>
);

const LinearIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
    <path d="M3 12C3 7.03 7.03 3 12 3C16.97 3 21 7.03 21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12Z" fill="#5E6AD2" />
    <path d="M16.5 9L10.5 15L7.5 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  authState: AuthState;
  settings: UserSettings;
  onUpdateSettings: (settings: Partial<UserSettings>) => void;
  onDisconnectService: (serviceId: string) => void;
  onConnectService: (serviceId: string) => void;
}

export function SettingsPanel({
  isOpen,
  onClose,
  authState,
  settings,
  onUpdateSettings,
  onDisconnectService,
  onConnectService,
}: SettingsPanelProps) {
  const services = [
    {
      id: 'github' as const,
      name: 'GitHub',
      icon: <GitHubIcon />,
      required: true,
    },
    { id: 'jira' as const, name: 'Jira', icon: <JiraIcon /> },
    { id: 'slack' as const, name: 'Slack', icon: <SlackIcon /> },
    { id: 'linear' as const, name: 'Linear', icon: <LinearIcon /> },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed right-0 top-0 h-full w-[360px] bg-[#161B22] border-l border-[#30363D] z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-[#30363D]">
              <h2 className="text-lg font-semibold text-[#C9D1D9]">Settings</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-[#1C2128] rounded-md transition-colors"
              >
                <X className="w-5 h-5 text-[#8B949E]" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Notifications Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-[#C9D1D9] uppercase tracking-wide">
                  Notifications
                </h3>
                <div className="bg-[#0D1117] rounded-lg border border-[#30363D] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {settings.notificationsEnabled ? (
                        <Bell className="w-5 h-5 text-[#58A6FF]" />
                      ) : (
                        <BellOff className="w-5 h-5 text-[#8B949E]" />
                      )}
                      <div>
                        <p className="text-sm text-[#C9D1D9]">
                          Browser Notifications
                        </p>
                        <p className="text-xs text-[#8B949E]">
                          Get notified when context is ready
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.notificationsEnabled}
                      onCheckedChange={(checked) =>
                        onUpdateSettings({ notificationsEnabled: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Auto Refresh Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-[#C9D1D9] uppercase tracking-wide">
                  Behavior
                </h3>
                <div className="bg-[#0D1117] rounded-lg border border-[#30363D] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <RefreshCw className="w-5 h-5 text-[#8B949E]" />
                      <div>
                        <p className="text-sm text-[#C9D1D9]">Auto Refresh</p>
                        <p className="text-xs text-[#8B949E]">
                          Automatically refresh when PR updates
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={settings.autoRefresh}
                      onCheckedChange={(checked) =>
                        onUpdateSettings({ autoRefresh: checked })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Context Sources Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-[#C9D1D9] uppercase tracking-wide">
                  Context Sources
                </h3>
                <div className="bg-[#0D1117] rounded-lg border border-[#30363D] divide-y divide-[#30363D]">
                  {(['jira', 'slack', 'linear'] as const).map((source) => (
                    <div
                      key={source}
                      className="flex items-center justify-between p-4"
                    >
                      <div className="flex items-center gap-3">
                        {source === 'jira' && <JiraIcon />}
                        {source === 'slack' && <SlackIcon />}
                        {source === 'linear' && <LinearIcon />}
                        <span className="text-sm text-[#C9D1D9] capitalize">
                          {source}
                        </span>
                      </div>
                      <Switch
                        checked={settings.enabledSources[source]}
                        onCheckedChange={(checked) =>
                          onUpdateSettings({
                            enabledSources: {
                              ...settings.enabledSources,
                              [source]: checked,
                            },
                          })
                        }
                        disabled={!authState.connectedServices[source]}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected Accounts Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-[#C9D1D9] uppercase tracking-wide">
                  Connected Accounts
                </h3>
                <div className="space-y-2">
                  {services.map((service) => {
                    const isConnected =
                      authState.connectedServices[service.id];

                    return (
                      <div
                        key={service.id}
                        className={cn(
                          'flex items-center justify-between p-3 rounded-lg border',
                          isConnected
                            ? 'bg-[#3FB950]/10 border-[#3FB950]/30'
                            : 'bg-[#0D1117] border-[#30363D]'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'w-8 h-8 rounded flex items-center justify-center',
                              isConnected ? 'bg-[#3FB950]/20' : 'bg-[#30363D]'
                            )}
                          >
                            {service.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-[#C9D1D9]">
                                {service.name}
                              </span>
                              {service.required && (
                                <span className="text-[9px] px-1 py-0.5 bg-[#F85149]/20 text-[#F85149] rounded">
                                  Required
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[#8B949E]">
                              {isConnected ? 'Connected' : 'Not connected'}
                            </span>
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="ghost"
                          className={cn(
                            'h-8',
                            isConnected
                              ? 'text-[#8B949E] hover:text-[#F85149] hover:bg-[#F85149]/10'
                              : 'text-[#58A6FF] hover:bg-[#58A6FF]/10'
                          )}
                          onClick={() =>
                            isConnected
                              ? onDisconnectService(service.id)
                              : onConnectService(service.id)
                          }
                          disabled={service.required && isConnected}
                        >
                          {isConnected ? (
                            <>
                              <Unlink className="w-3 h-3 mr-1" />
                              Disconnect
                            </>
                          ) : (
                            <>
                              <Link className="w-3 h-3 mr-1" />
                              Connect
                            </>
                          )}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-[#30363D] bg-[#0D1117]">
              <p className="text-xs text-[#8B949E] text-center">
                PR Review Context Builder v1.0.0
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
