import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import type { SlackThread } from '@/types/context';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

// Slack brand icon
const SlackIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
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

interface SlackThreadDigestProps {
  threads: SlackThread[];
}

export function SlackThreadDigest({ threads }: SlackThreadDigestProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const handleCopyLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    toast.success('Thread link copied to clipboard');
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const formatTimestamp = (timestamp: string) => {
    return format(new Date(timestamp), 'MMM d, h:mm a');
  };

  if (threads.length === 0) return null;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-[#161B22] border border-[#30363D] rounded-md overflow-hidden"
      >
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:bg-[#1C2128] transition-colors">
            <div className="flex items-center gap-2">
              <SlackIcon />
              <span className="text-sm font-medium text-[#C9D1D9]">
                Slack Threads
              </span>
              <span className="text-xs text-[#8B949E]">
                ({threads.reduce((acc, t) => acc + t.messages.length, 0)} messages)
              </span>
            </div>
            <ChevronDown
              className={cn(
                'w-4 h-4 text-[#8B949E] transition-transform duration-200',
                isOpen && 'rotate-180'
              )}
            />
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-3 pb-3 space-y-3">
            {threads.map((thread) => (
              <div
                key={thread.id}
                className="bg-[#0D1117] rounded border border-[#30363D] overflow-hidden"
              >
                {/* Thread Header */}
                <div className="flex items-center justify-between px-3 py-2 border-b border-[#30363D]">
                  <code className="font-mono text-xs text-[#8B949E]">
                    {thread.channelName}
                  </code>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyLink(thread.url)}
                      className="p-1 hover:bg-[#1C2128] rounded transition-colors"
                      title="Copy thread link"
                    >
                      {copiedUrl === thread.url ? (
                        <Check className="w-3 h-3 text-[#3FB950]" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#8B949E]" />
                      )}
                    </button>
                    <a
                      href={thread.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 hover:bg-[#1C2128] rounded transition-colors"
                      title="Open in Slack"
                    >
                      <ExternalLink className="w-3 h-3 text-[#8B949E]" />
                    </a>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="max-h-48">
                  <div className="p-2 space-y-3">
                    {thread.messages.map((message) => (
                      <div key={message.id} className="flex gap-2">
                        <Avatar className="w-6 h-6 flex-shrink-0">
                          <AvatarImage src={message.author.avatarUrl} />
                          <AvatarFallback className="text-[8px] bg-[#30363D] text-[#8B949E]">
                            {message.author.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xs font-medium text-[#C9D1D9]">
                              {message.author.name}
                            </span>
                            <span className="text-[10px] text-[#8B949E]">
                              {formatTimestamp(message.timestamp)}
                            </span>
                          </div>
                          <p className="text-xs text-[#C9D1D9] mt-0.5 leading-relaxed">
                            {message.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </motion.div>
    </Collapsible>
  );
}
