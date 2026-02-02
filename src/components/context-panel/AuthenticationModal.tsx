import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// GitHub Icon
const GitHubIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

// Jira Icon
const JiraIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M12.0001 2L3.00006 11L7.50006 15.5L12.0001 11L16.5001 15.5L21.0001 11L12.0001 2Z"
      fill="#2684FF"
    />
    <path
      d="M7.50006 15.5L12.0001 20L16.5001 15.5L12.0001 11L7.50006 15.5Z"
      fill="#2684FF"
    />
  </svg>
);

// Slack Icon
const SlackIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z"
      fill="#E01E5A"
    />
    <path
      d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z"
      fill="#36C5F0"
    />
    <path
      d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.687 8.834a2.528 2.528 0 0 1-2.521 2.521 2.527 2.527 0 0 1-2.521-2.521V2.522A2.527 2.527 0 0 1 15.166 0a2.528 2.528 0 0 1 2.521 2.522v6.312z"
      fill="#2EB67D"
    />
    <path
      d="M15.166 18.956a2.528 2.528 0 0 1 2.521 2.522A2.528 2.528 0 0 1 15.166 24a2.527 2.527 0 0 1-2.521-2.522v-2.522h2.521zM15.166 17.687a2.527 2.527 0 0 1-2.521-2.521 2.526 2.526 0 0 1 2.521-2.521h6.312A2.527 2.527 0 0 1 24 15.166a2.528 2.528 0 0 1-2.522 2.521h-6.312z"
      fill="#ECB22E"
    />
  </svg>
);

// Linear Icon
const LinearIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12Z"
      fill="#5E6AD2"
    />
    <path
      d="M16.5 9L10.5 15L7.5 12"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface AuthService {
  id: 'github' | 'jira' | 'slack' | 'linear';
  name: string;
  icon: React.ReactNode;
  description: string;
  required?: boolean;
}

const services: AuthService[] = [
  {
    id: 'github',
    name: 'GitHub',
    icon: <GitHubIcon />,
    description: 'Required for PR detection and review features',
    required: true,
  },
  {
    id: 'jira',
    name: 'Jira',
    icon: <JiraIcon />,
    description: 'Link tickets and view acceptance criteria',
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: <SlackIcon />,
    description: 'Surface relevant conversations and threads',
  },
  {
    id: 'linear',
    name: 'Linear',
    icon: <LinearIcon />,
    description: 'Connect issues and project context',
  },
];

interface AuthenticationModalProps {
  isOpen: boolean;
  onClose: () => void;
  connectedServices: Record<string, boolean>;
  onConnect: (serviceId: string) => Promise<void>;
}

export function AuthenticationModal({
  isOpen,
  onClose,
  connectedServices,
  onConnect,
}: AuthenticationModalProps) {
  const [connectingService, setConnectingService] = useState<string | null>(null);

  const handleConnect = async (serviceId: string) => {
    setConnectingService(serviceId);
    try {
      await onConnect(serviceId);
    } finally {
      setConnectingService(null);
    }
  };

  const allRequiredConnected = services
    .filter((s) => s.required)
    .every((s) => connectedServices[s.id]);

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

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50"
          >
            <div className="bg-[#161B22] border border-[#30363D] rounded-lg shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#30363D]">
                <div>
                  <h2 className="text-lg font-semibold text-[#C9D1D9]">
                    Connect Your Accounts
                  </h2>
                  <p className="text-sm text-[#8B949E] mt-0.5">
                    Link your tools to unlock PR context
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-[#1C2128] rounded-md transition-colors"
                >
                  <X className="w-5 h-5 text-[#8B949E]" />
                </button>
              </div>

              {/* Services List */}
              <div className="p-6 space-y-3">
                {services.map((service) => {
                  const isConnected = connectedServices[service.id];
                  const isConnecting = connectingService === service.id;

                  return (
                    <div
                      key={service.id}
                      className={cn(
                        'flex items-center justify-between p-4 rounded-lg border transition-colors',
                        isConnected
                          ? 'bg-[#3FB950]/10 border-[#3FB950]/30'
                          : 'bg-[#0D1117] border-[#30363D] hover:border-[#58A6FF]/50'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'w-10 h-10 rounded-lg flex items-center justify-center',
                            isConnected ? 'bg-[#3FB950]/20' : 'bg-[#30363D]'
                          )}
                        >
                          {service.icon}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[#C9D1D9]">
                              {service.name}
                            </span>
                            {service.required && (
                              <span className="text-[10px] px-1.5 py-0.5 bg-[#F85149]/20 text-[#F85149] rounded">
                                Required
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#8B949E] mt-0.5">
                            {service.description}
                          </p>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant={isConnected ? 'outline' : 'default'}
                        className={cn(
                          isConnected
                            ? 'border-[#3FB950] text-[#3FB950] hover:bg-[#3FB950]/10'
                            : 'bg-[#30363D] hover:bg-[#58A6FF] text-[#C9D1D9]'
                        )}
                        onClick={() => handleConnect(service.id)}
                        disabled={isConnecting || isConnected}
                      >
                        {isConnecting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isConnected ? (
                          <>
                            <Check className="w-4 h-4 mr-1" />
                            Connected
                          </>
                        ) : (
                          'Connect'
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-[#30363D] bg-[#0D1117]">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#8B949E]">
                    We use OAuth for secure authentication
                  </p>
                  <Button
                    onClick={onClose}
                    disabled={!allRequiredConnected}
                    className={cn(
                      'bg-[#58A6FF] hover:bg-[#58A6FF]/90 text-white',
                      !allRequiredConnected && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    {allRequiredConnected ? 'Get Started' : 'Connect GitHub First'}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
