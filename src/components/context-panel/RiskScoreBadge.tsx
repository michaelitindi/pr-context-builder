import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  Shield,
  Flame,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import type { RiskAssessment, RiskLevel, RiskReason } from '@/types/context';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const getRiskConfig = (level: RiskLevel) => {
  switch (level) {
    case 'low':
      return {
        color: 'text-[#3FB950]',
        bgColor: 'bg-[#3FB950]',
        bgOpacity: 'bg-[#3FB950]/20',
        borderColor: 'border-[#3FB950]/30',
        label: 'Low Risk',
        gradient: 'from-[#238636] to-[#3FB950]',
      };
    case 'medium':
      return {
        color: 'text-[#D29922]',
        bgColor: 'bg-[#D29922]',
        bgOpacity: 'bg-[#D29922]/20',
        borderColor: 'border-[#D29922]/30',
        label: 'Medium Risk',
        gradient: 'from-[#9E6A03] to-[#D29922]',
      };
    case 'high':
      return {
        color: 'text-[#F85149]',
        bgColor: 'bg-[#F85149]',
        bgOpacity: 'bg-[#F85149]/20',
        borderColor: 'border-[#F85149]/30',
        label: 'High Risk',
        gradient: 'from-[#DA3633] to-[#F85149]',
      };
  }
};

const getRiskIcon = (type: RiskReason['type']) => {
  switch (type) {
    case 'security':
      return Shield;
    case 'complexity':
    case 'performance':
      return Flame;
    case 'tests':
    case 'testing':
      return AlertTriangle;
    case 'breaking':
      return Zap;
    default:
      return AlertTriangle;
  }
};

interface RiskScoreBadgeProps {
  assessment: RiskAssessment;
}

export function RiskScoreBadge({ assessment }: RiskScoreBadgeProps) {
  const [isOpen, setIsOpen] = useState(true);
  const config = getRiskConfig(assessment.level);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-[#161B22] border border-[#30363D] rounded-md overflow-hidden"
      >
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-3 hover:bg-[#1C2128] transition-colors">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#8B949E]" />
              <span className="text-sm font-medium text-[#C9D1D9]">
                Risk Assessment
              </span>
            </div>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        'px-2 py-0.5 rounded text-xs font-semibold',
                        config.bgOpacity,
                        config.color,
                        config.borderColor,
                        'border',
                        assessment.level === 'high' && 'animate-pulse-subtle'
                      )}
                    >
                      {config.label}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent
                    side="left"
                    className="bg-[#161B22] border-[#30363D] text-[#C9D1D9]"
                  >
                    <p className="text-xs">
                      Risk score: {assessment.score}/100
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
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
            className="px-3 pb-3 space-y-3"
          >
            {/* Risk Score Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8B949E]">Risk Score</span>
                <span className={cn('font-mono font-medium', config.color)}>
                  {assessment.score}/100
                </span>
              </div>
              <div className="h-2 bg-[#0D1117] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${assessment.score}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className={cn(
                    'h-full rounded-full bg-gradient-to-r',
                    config.gradient
                  )}
                />
              </div>
            </div>

            {/* Risk Factors */}
            <div className="space-y-2">
              <span className="text-xs font-medium text-[#8B949E] uppercase tracking-wide">
                Risk Factors
              </span>
              <div className="space-y-2">
                {assessment.reasons.map((reason, index) => {
                  const Icon = getRiskIcon(reason.type);
                  const reasonConfig = getRiskConfig(reason.severity);

                  return (
                    <div
                      key={index}
                      className="flex items-start gap-2 p-2 bg-[#0D1117] rounded border-l-2"
                      style={{
                        borderColor:
                          reason.severity === 'high'
                            ? '#F85149'
                            : reason.severity === 'medium'
                            ? '#D29922'
                            : '#3FB950',
                      }}
                    >
                      <Icon
                        className={cn('w-4 h-4 mt-0.5 flex-shrink-0', reasonConfig.color)}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-medium text-[#C9D1D9] capitalize">
                            {reason.type}
                          </span>
                          <span
                            className={cn(
                              'text-[10px] px-1 py-0.5 rounded',
                              reasonConfig.bgOpacity,
                              reasonConfig.color
                            )}
                          >
                            {reason.severity}
                          </span>
                        </div>
                        <p className="text-xs text-[#8B949E]">
                          {reason.description}
                        </p>
                      </div>
                    </div>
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
