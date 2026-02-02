import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, FileCode2 } from 'lucide-react';
import type { FileChange } from '@/types/context';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface FileChangeHeatmapProps {
  files: FileChange[];
  onFileClick?: (path: string) => void;
}

const getComplexityColor = (complexity: number) => {
  if (complexity <= 3) return { bg: 'bg-[#3FB950]', text: 'Low' };
  if (complexity <= 6) return { bg: 'bg-[#D29922]', text: 'Medium' };
  return { bg: 'bg-[#F85149]', text: 'High' };
};

const getChangeIntensity = (additions: number, deletions: number) => {
  const total = additions + deletions;
  if (total < 20) return 'opacity-40';
  if (total < 50) return 'opacity-60';
  if (total < 100) return 'opacity-80';
  return 'opacity-100';
};

export function FileChangeHeatmap({ files, onFileClick }: FileChangeHeatmapProps) {
  const [isOpen, setIsOpen] = useState(true);

  const totalAdditions = files.reduce((acc, f) => acc + f.additions, 0);
  const totalDeletions = files.reduce((acc, f) => acc + f.deletions, 0);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-[#161B22] border border-[#30363D] rounded-md overflow-hidden"
      >
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:bg-[#1C2128] transition-colors">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-[#8B949E]" />
              <span className="text-sm font-medium text-[#C9D1D9]">
                File Changes
              </span>
              <span className="text-xs text-[#8B949E]">
                ({files.length} files)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[#3FB950]">
                +{totalAdditions}
              </span>
              <span className="text-xs font-mono text-[#F85149]">
                -{totalDeletions}
              </span>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-[#8B949E] transition-transform duration-200',
                  isOpen && 'rotate-180'
                )}
              />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-3 pb-3"
          >
            {/* Minimap */}
            <div className="mb-3">
              <div className="flex gap-0.5 p-2 bg-[#0D1117] rounded">
                <TooltipProvider>
                  {files.map((file, index) => {
                    const complexity = getComplexityColor(file.complexity);
                    const intensity = getChangeIntensity(file.additions, file.deletions);
                    const fileName = file.path.split('/').pop();

                    return (
                      <Tooltip key={index}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => onFileClick?.(file.path)}
                            className={cn(
                              'h-8 min-w-[12px] flex-1 rounded-sm transition-all hover:scale-y-110 cursor-pointer',
                              complexity.bg,
                              intensity
                            )}
                          />
                        </TooltipTrigger>
                        <TooltipContent
                          side="top"
                          className="bg-[#161B22] border-[#30363D]"
                        >
                          <div className="space-y-1">
                            <p className="font-mono text-xs text-[#C9D1D9]">
                              {fileName}
                            </p>
                            <div className="flex items-center gap-2 text-[10px]">
                              <span className="text-[#3FB950]">+{file.additions}</span>
                              <span className="text-[#F85149]">-{file.deletions}</span>
                              <span className="text-[#8B949E]">
                                Complexity: {complexity.text}
                              </span>
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </TooltipProvider>
              </div>
            </div>

            {/* File List */}
            <ScrollArea className="max-h-48">
              <div className="space-y-1">
                {files.map((file, index) => {
                  const complexity = getComplexityColor(file.complexity);

                  return (
                    <button
                      key={index}
                      onClick={() => onFileClick?.(file.path)}
                      className="w-full flex items-center justify-between p-2 bg-[#0D1117] rounded hover:bg-[#1C2128] transition-colors group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={cn(
                            'w-2 h-2 rounded-full flex-shrink-0',
                            complexity.bg
                          )}
                        />
                        <code className="font-mono text-xs text-[#C9D1D9] truncate group-hover:text-[#58A6FF]">
                          {file.path}
                        </code>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <span className="text-xs font-mono text-[#3FB950]">
                          +{file.additions}
                        </span>
                        <span className="text-xs font-mono text-[#F85149]">
                          -{file.deletions}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>

            {/* Legend */}
            <div className="flex items-center justify-end gap-3 mt-3 pt-2 border-t border-[#30363D]">
              <span className="text-[10px] text-[#8B949E] uppercase">Complexity:</span>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-[#3FB950]" />
                  <span className="text-[10px] text-[#8B949E]">Low</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-[#D29922]" />
                  <span className="text-[10px] text-[#8B949E]">Med</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-[#F85149]" />
                  <span className="text-[10px] text-[#8B949E]">High</span>
                </div>
              </div>
            </div>
          </motion.div>
        </CollapsibleContent>
      </motion.div>
    </Collapsible>
  );
}
