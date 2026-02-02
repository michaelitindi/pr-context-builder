import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

export function ContextPanelSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4 p-4"
    >
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Skeleton className="w-6 h-6 rounded bg-[#30363D]" />
          <Skeleton className="w-32 h-4 rounded bg-[#30363D]" />
        </div>
        <Skeleton className="w-8 h-8 rounded bg-[#30363D]" />
      </div>

      {/* PR Title Skeleton */}
      <div className="space-y-2">
        <Skeleton className="w-20 h-3 rounded bg-[#30363D]" />
        <Skeleton className="w-full h-5 rounded bg-[#30363D]" />
      </div>

      {/* Section Skeletons */}
      {[1, 2, 3, 4, 5].map((index) => (
        <div
          key={index}
          className="bg-[#161B22] border border-[#30363D] rounded-md p-3 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Skeleton className="w-4 h-4 rounded bg-[#30363D]" />
            <Skeleton className="w-24 h-4 rounded bg-[#30363D]" />
          </div>
          <div className="space-y-2">
            <Skeleton className="w-full h-3 rounded bg-[#30363D]" />
            <Skeleton className="w-3/4 h-3 rounded bg-[#30363D]" />
            <Skeleton className="w-1/2 h-3 rounded bg-[#30363D]" />
          </div>
        </div>
      ))}
    </motion.div>
  );
}
