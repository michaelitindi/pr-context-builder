/**
 * Demo Page - Shows the Context Panel with mock data
 * This is a standalone demo that works without the backend
 */

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { Play, Settings2 } from 'lucide-react';
import {
  ContextPanel,
  AuthenticationModal,
  SettingsPanel,
} from '@/components/context-panel';
import { MockGitHubPRPage } from '@/components/MockGitHubPRPage';
import {
  mockPRContext,
  mockAuthState,
  mockUserSettings,
} from '@/lib/mock-data';
import type { PRContext, AuthState, UserSettings } from '@/types/context';
import { Button } from '@/components/ui/button';

export function Demo() {
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showDemoOverlay, setShowDemoOverlay] = useState(true);

  const [context, setContext] = useState<PRContext>({
    ...mockPRContext,
    isLoading: true,
  });
  const [authState, setAuthState] = useState<AuthState>(mockAuthState);
  const [settings, setSettings] = useState<UserSettings>(mockUserSettings);

  // Simulate initial data loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setContext({ ...mockPRContext, isLoading: false });
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setContext((prev) => ({ ...prev, isLoading: true }));
    setTimeout(() => {
      setContext({ ...mockPRContext, isLoading: false });
      toast.success('Context refreshed successfully');
    }, 1000);
  };

  const handleConnectService = async (serviceId: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setAuthState((prev) => ({
      ...prev,
      connectedServices: {
        ...prev.connectedServices,
        [serviceId]: true,
      },
    }));
    toast.success(`${serviceId.charAt(0).toUpperCase() + serviceId.slice(1)} connected successfully`);
  };

  const handleDisconnectService = (serviceId: string) => {
    setAuthState((prev) => ({
      ...prev,
      connectedServices: {
        ...prev.connectedServices,
        [serviceId]: false,
      },
    }));
    toast.info(`${serviceId.charAt(0).toUpperCase() + serviceId.slice(1)} disconnected`);
  };

  const handleUpdateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    toast.success('Settings updated');
  };

  const handleToggleNotifications = () => {
    if (!settings.notificationsEnabled) {
      if ('Notification' in window) {
        Notification.requestPermission().then((permission) => {
          if (permission === 'granted') {
            setSettings((prev) => ({ ...prev, notificationsEnabled: true }));
            toast.success('Notifications enabled');
          } else {
            toast.error('Notification permission denied');
          }
        });
      }
    } else {
      setSettings((prev) => ({ ...prev, notificationsEnabled: false }));
      toast.info('Notifications disabled');
    }
  };

  return (
    <div className="w-screen h-screen bg-[#0D1117] flex overflow-hidden relative">
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#161B22',
            color: '#C9D1D9',
            border: '1px solid #30363D',
          },
        }}
      />

      {/* Demo Overlay */}
      <AnimatePresence>
        {showDemoOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-[#0D1117]/90 backdrop-blur-sm flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#161B22] border border-[#30363D] rounded-lg p-8 max-w-lg text-center"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-[#58A6FF] to-[#3FB950] rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-[#C9D1D9] mb-2">
                PR Review Context Builder
              </h1>
              <p className="text-[#8B949E] mb-6">
                This demo shows the browser extension context panel in action. 
                Click below to see how it aggregates context from GitHub, Jira, 
                Slack, and more into a unified review experience.
              </p>
              <Button 
                onClick={() => setShowDemoOverlay(false)}
                className="bg-[#238636] hover:bg-[#2EA043] text-white"
              >
                <Play className="w-4 h-4 mr-2" />
                Start Demo
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mock GitHub PR Page */}
      <MockGitHubPRPage context={context} />

      {/* Context Panel */}
      <AnimatePresence>
        {isPanelOpen && (
          <ContextPanel
            context={context}
            authState={authState}
            settings={settings}
            onClose={() => setIsPanelOpen(false)}
            onRefresh={handleRefresh}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onToggleNotifications={handleToggleNotifications}
          />
        )}
      </AnimatePresence>

      {/* Toggle Button when panel is closed */}
      <AnimatePresence>
        {!isPanelOpen && (
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onClick={() => setIsPanelOpen(true)}
            className="fixed right-4 top-1/2 -translate-y-1/2 z-40 bg-[#161B22] border border-[#30363D] rounded-md px-3 py-4 hover:bg-[#1C2128] transition-colors group"
          >
            <div className="flex flex-col items-center gap-2">
              <svg
                className="w-5 h-5 text-[#C9D1D9] group-hover:text-[#58A6FF] transition-colors"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span className="text-xs text-[#8B949E] group-hover:text-[#C9D1D9] transition-colors writing-mode-vertical">
                Context
              </span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Authentication Modal */}
      <AuthenticationModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        connectedServices={authState.connectedServices}
        onConnect={handleConnectService}
      />

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        authState={authState}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onDisconnectService={handleDisconnectService}
        onConnectService={handleConnectService}
      />
    </div>
  );
}

export default Demo;
