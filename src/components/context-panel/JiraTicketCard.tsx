import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import type { JiraTicket } from '@/types/context';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

// Jira brand icon
const JiraIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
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

interface JiraTicketCardProps {
  ticket: JiraTicket;
}

export function JiraTicketCard({ ticket }: JiraTicketCardProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopyId = async () => {
    await navigator.clipboard.writeText(ticket.key);
    setCopied(true);
    toast.success('Ticket ID copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('done') || statusLower.includes('complete')) {
      return 'bg-[#3FB950]/20 text-[#3FB950] border-[#3FB950]/30';
    }
    if (statusLower.includes('progress')) {
      return 'bg-[#58A6FF]/20 text-[#58A6FF] border-[#58A6FF]/30';
    }
    if (statusLower.includes('review')) {
      return 'bg-[#D29922]/20 text-[#D29922] border-[#D29922]/30';
    }
    return 'bg-[#8B949E]/20 text-[#8B949E] border-[#8B949E]/30';
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#161B22] border border-[#30363D] rounded-md overflow-hidden"
      >
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:bg-[#1C2128] transition-colors">
            <div className="flex items-center gap-2">
              <JiraIcon />
              <span className="text-sm font-medium text-[#C9D1D9]">
                Jira Ticket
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-3 pb-3 space-y-3"
          >
            {/* Ticket ID and Status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <code className="font-mono text-xs px-1.5 py-0.5 bg-[#0D1117] rounded text-[#58A6FF] border-l-2 border-[#58A6FF]">
                  {ticket.key}
                </code>
                <button
                  onClick={handleCopyId}
                  className="p-1 hover:bg-[#1C2128] rounded transition-colors"
                  title="Copy ticket ID"
                >
                  {copied ? (
                    <Check className="w-3 h-3 text-[#3FB950]" />
                  ) : (
                    <Copy className="w-3 h-3 text-[#8B949E]" />
                  )}
                </button>
              </div>
              <Badge className={cn('text-xs', getStatusColor(ticket.status))}>
                {ticket.status}
              </Badge>
            </div>

            {/* Summary */}
            <p className="text-sm text-[#C9D1D9] leading-relaxed">
              {ticket.summary}
            </p>

            {/* Assignee */}
            <div className="flex items-center gap-2">
              <Avatar className="w-5 h-5">
                <AvatarImage src={ticket.assignee.avatarUrl} />
                <AvatarFallback className="text-[10px] bg-[#30363D] text-[#8B949E]">
                  {ticket.assignee.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-[#8B949E]">
                {ticket.assignee.name}
              </span>
            </div>

            {/* Acceptance Criteria */}
            {ticket.acceptanceCriteria.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-medium text-[#8B949E] uppercase tracking-wide">
                  Acceptance Criteria
                </span>
                <ul className="space-y-1">
                  {ticket.acceptanceCriteria.map((criteria, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-xs text-[#C9D1D9]"
                    >
                      <span className="text-[#3FB950] mt-0.5">•</span>
                      {criteria}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Open in Jira button */}
            <a
              href={ticket.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#58A6FF] hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              Open in Jira
            </a>
          </motion.div>
        </CollapsibleContent>
      </motion.div>
    </Collapsible>
  );
}
