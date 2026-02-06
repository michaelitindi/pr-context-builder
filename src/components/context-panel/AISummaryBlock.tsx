import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import type { AISummary } from '@/types/context';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface AISummaryBlockProps {
  summary: AISummary;
  onFeedback?: (positive: boolean) => void;
}

export function AISummaryBlock({ summary, onFeedback }: AISummaryBlockProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'positive' | 'negative' | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(summary.content);
    setCopied(true);
    toast.success('Summary copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = (positive: boolean) => {
    setFeedback(positive ? 'positive' : 'negative');
    onFeedback?.(positive);
    toast.success('Thanks for your feedback!');
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-[#161B22] border border-[#30363D] rounded-md overflow-hidden"
      >
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:bg-[#1C2128] transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-br from-[#58A6FF] to-[#A371F7] flex items-center justify-center">
                <Sparkles className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-sm font-medium text-[#C9D1D9]">
                AI Summary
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
            {/* Summary Content */}
            <div className="relative">
              <p className="text-sm text-[#C9D1D9] leading-relaxed bg-[#0D1117] rounded p-3 border-l-2 border-[#58A6FF]">
                {summary.content}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#8B949E]">
                Generated {format(new Date(summary.generatedAt), 'MMM d, h:mm a')}
              </span>
              
              <div className="flex items-center gap-2">
                {/* Copy Button */}
                <button
                  onClick={handleCopy}
                  className="p-1.5 hover:bg-[#1C2128] rounded transition-colors"
                  title="Copy summary"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#3FB950]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#8B949E]" />
                  )}
                </button>

                {/* Feedback Buttons */}
                <div className="flex items-center gap-1 ml-2 pl-2 border-l border-[#30363D]">
                  <button
                    onClick={() => handleFeedback(true)}
                    className={cn(
                      'p-1.5 rounded transition-colors',
                      feedback === 'positive'
                        ? 'bg-[#3FB950]/20 text-[#3FB950]'
                        : 'hover:bg-[#1C2128] text-[#8B949E]'
                    )}
                    title="Helpful"
                    disabled={feedback !== null}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleFeedback(false)}
                    className={cn(
                      'p-1.5 rounded transition-colors',
                      feedback === 'negative'
                        ? 'bg-[#F85149]/20 text-[#F85149]'
                        : 'hover:bg-[#1C2128] text-[#8B949E]'
                    )}
                    title="Not helpful"
                    disabled={feedback !== null}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {feedback && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-[#8B949E]"
              >
                Thanks for your feedback!
              </motion.p>
            )}
          </motion.div>
        </CollapsibleContent>
      </motion.div>
    </Collapsible>
  );
}
