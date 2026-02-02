import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Users, Plus, Check } from 'lucide-react';
import type { SuggestedReviewer } from '@/types/context';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ReviewerSuggestionChipsProps {
  reviewers: SuggestedReviewer[];
  onAddReviewer?: (reviewer: SuggestedReviewer) => void;
}

export function ReviewerSuggestionChips({
  reviewers,
  onAddReviewer,
}: ReviewerSuggestionChipsProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [addedReviewers, setAddedReviewers] = useState<Set<string>>(new Set());

  const handleAddReviewer = (reviewer: SuggestedReviewer) => {
    setAddedReviewers((prev) => new Set(prev).add(reviewer.id));
    onAddReviewer?.(reviewer);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-[#161B22] border border-[#30363D] rounded-md overflow-hidden"
      >
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:bg-[#1C2128] transition-colors">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#8B949E]" />
              <span className="text-sm font-medium text-[#C9D1D9]">
                Suggested Reviewers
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
            className="px-3 pb-3 space-y-2"
          >
            {reviewers.map((reviewer) => {
              const isAdded = addedReviewers.has(reviewer.id);

              return (
                <div
                  key={reviewer.id}
                  className="flex items-center justify-between p-2 bg-[#0D1117] rounded hover:bg-[#1C2128] transition-colors group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar className="w-7 h-7">
                      <AvatarImage src={reviewer.avatarUrl} />
                      <AvatarFallback className="text-[10px] bg-[#30363D] text-[#8B949E]">
                        {reviewer.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#C9D1D9] truncate">
                          {reviewer.name}
                        </span>
                        <span className="text-xs text-[#8B949E]">
                          @{reviewer.username}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {reviewer.expertise.map((skill) => (
                          <Badge
                            key={skill}
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 border-[#30363D] text-[#8B949E]"
                          >
                            {skill}
                          </Badge>
                        ))}
                        <span className="text-[10px] text-[#8B949E]">
                          {reviewer.codeOwnership}% ownership
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddReviewer(reviewer)}
                    disabled={isAdded}
                    className={cn(
                      'flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-all',
                      isAdded
                        ? 'bg-[#3FB950]/20 text-[#3FB950]'
                        : 'bg-[#30363D] text-[#C9D1D9] hover:bg-[#58A6FF] hover:text-white'
                    )}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3 h-3" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        Add
                      </>
                    )}
                  </button>
                </div>
              );
            })}

            {/* Code Ownership Bar */}
            <div className="mt-3 pt-2 border-t border-[#30363D]">
              <span className="text-[10px] text-[#8B949E] uppercase tracking-wide">
                Code Ownership Distribution
              </span>
              <div className="flex h-2 mt-1.5 rounded-full overflow-hidden">
                {reviewers.map((reviewer, index) => {
                  const colors = ['bg-[#58A6FF]', 'bg-[#A371F7]', 'bg-[#3FB950]', 'bg-[#D29922]'];
                  return (
                    <div
                      key={reviewer.id}
                      className={cn('h-full transition-all', colors[index % colors.length])}
                      style={{ width: `${reviewer.codeOwnership}%` }}
                      title={`${reviewer.name}: ${reviewer.codeOwnership}%`}
                    />
                  );
                })}
              </div>
            </div>
          </motion.div>
        </CollapsibleContent>
      </motion.div>
    </Collapsible>
  );
}
