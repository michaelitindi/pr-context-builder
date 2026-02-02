import { motion } from 'framer-motion';
import {
  GitPullRequest,
  GitMerge,
  MessageSquare,
  Check,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PRContext } from '@/types/context';
import { cn } from '@/lib/utils';

// GitHub Icon
const GitHubIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

interface MockGitHubPRPageProps {
  context: PRContext;
}

export function MockGitHubPRPage({ context }: MockGitHubPRPageProps) {
  return (
    <div className="flex-1 bg-[#0D1117] overflow-auto">
      {/* GitHub Header */}
      <header className="bg-[#161B22] border-b border-[#30363D] px-6 py-4">
        <div className="flex items-center gap-4">
          <GitHubIcon />
          <nav className="flex items-center gap-4">
            <a href="#" className="text-sm text-[#C9D1D9] hover:text-white">
              {context.repository.split('/')[0]}
            </a>
            <span className="text-[#8B949E]">/</span>
            <a
              href="#"
              className="text-sm font-semibold text-[#C9D1D9] hover:text-white"
            >
              {context.repository.split('/')[1]}
            </a>
          </nav>
        </div>
      </header>

      {/* PR Header */}
      <div className="px-6 py-6 border-b border-[#30363D]">
        <div className="max-w-4xl">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h1 className="text-2xl font-semibold text-[#C9D1D9] mb-2">
                {context.prTitle}
                <span className="text-[#8B949E] font-normal ml-2">
                  #{context.prNumber}
                </span>
              </h1>
              <div className="flex items-center gap-3">
                <Badge className="bg-[#238636] text-white border-0 flex items-center gap-1">
                  <GitPullRequest className="w-3 h-3" />
                  Open
                </Badge>
                <span className="text-sm text-[#8B949E]">
                  <a href="#" className="text-[#C9D1D9] hover:text-[#58A6FF]">
                    {context.jiraTicket?.assignee.name || 'someone'}
                  </a>{' '}
                  wants to merge{' '}
                  <span className="font-mono text-xs bg-[#30363D] px-1.5 py-0.5 rounded">
                    feature/auth
                  </span>{' '}
                  into{' '}
                  <span className="font-mono text-xs bg-[#30363D] px-1.5 py-0.5 rounded">
                    main
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-[#30363D] px-6">
        <nav className="flex items-center gap-4 -mb-px">
          <button className="flex items-center gap-2 px-3 py-3 text-sm text-[#C9D1D9] border-b-2 border-[#F78166]">
            <MessageSquare className="w-4 h-4" />
            Conversation
            <span className="text-xs bg-[#30363D] px-1.5 rounded-full">3</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-3 text-sm text-[#8B949E] hover:text-[#C9D1D9] border-b-2 border-transparent">
            <Check className="w-4 h-4" />
            Commits
            <span className="text-xs bg-[#30363D] px-1.5 rounded-full">12</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-3 text-sm text-[#8B949E] hover:text-[#C9D1D9] border-b-2 border-transparent">
            <Clock className="w-4 h-4" />
            Checks
            <span className="text-xs bg-[#3FB950] text-white px-1.5 rounded-full">
              ✓
            </span>
          </button>
          <button className="flex items-center gap-2 px-3 py-3 text-sm text-[#8B949E] hover:text-[#C9D1D9] border-b-2 border-transparent">
            Files changed
            <span className="text-xs bg-[#30363D] px-1.5 rounded-full">
              {context.fileChanges.length}
            </span>
          </button>
        </nav>
      </div>

      {/* PR Content */}
      <div className="px-6 py-6">
        <div className="max-w-4xl flex gap-6">
          {/* Main Content */}
          <div className="flex-1 space-y-6">
            {/* PR Description */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#161B22] border border-[#30363D] rounded-md overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-[#30363D] bg-[#161B22]">
                <Avatar className="w-8 h-8">
                  <AvatarImage
                    src={context.jiraTicket?.assignee.avatarUrl}
                  />
                  <AvatarFallback className="bg-[#30363D] text-[#8B949E] text-xs">
                    SC
                  </AvatarFallback>
                </Avatar>
                <div>
                  <span className="text-sm font-medium text-[#C9D1D9]">
                    {context.jiraTicket?.assignee.name || 'Author'}
                  </span>
                  <span className="text-xs text-[#8B949E] ml-2">
                    commented 2 hours ago
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-base font-semibold text-[#C9D1D9] mb-3">
                  Description
                </h3>
                <p className="text-sm text-[#C9D1D9] mb-4">
                  This PR implements the OAuth 2.0 authentication flow with
                  GitHub as the identity provider. Key changes include:
                </p>
                <ul className="text-sm text-[#C9D1D9] list-disc list-inside space-y-1 mb-4">
                  <li>JWT token management with automatic refresh</li>
                  <li>Secure credential storage using encrypted localStorage</li>
                  <li>Authentication middleware for protected routes</li>
                  <li>User session handling across browser tabs</li>
                </ul>
                <h4 className="text-sm font-semibold text-[#C9D1D9] mb-2">
                  Testing
                </h4>
                <p className="text-sm text-[#C9D1D9]">
                  Unit tests added for all new functions. Integration tests
                  cover the full OAuth flow. Manual testing completed on
                  Chrome, Firefox, and Safari.
                </p>
              </div>
            </motion.div>

            {/* Timeline */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#238636] flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <div>
                  <span className="text-sm text-[#C9D1D9]">
                    <strong>marcusj</strong> approved these changes
                  </span>
                  <span className="text-xs text-[#8B949E] ml-2">1 hour ago</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#30363D] flex items-center justify-center">
                  <GitMerge className="w-4 h-4 text-[#8B949E]" />
                </div>
                <div>
                  <span className="text-sm text-[#C9D1D9]">
                    All checks have passed
                  </span>
                  <span className="text-xs text-[#8B949E] ml-2">1 hour ago</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-64 space-y-4">
            {/* Reviewers */}
            <div className="bg-[#161B22] border border-[#30363D] rounded-md p-4">
              <h3 className="text-xs font-medium text-[#8B949E] uppercase tracking-wide mb-3">
                Reviewers
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar className="w-5 h-5">
                      <AvatarImage src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&q=80" />
                      <AvatarFallback className="text-[8px] bg-[#30363D]">
                        MJ
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-[#C9D1D9]">marcusj</span>
                  </div>
                  <Check className="w-4 h-4 text-[#3FB950]" />
                </div>
              </div>
            </div>

            {/* Labels */}
            <div className="bg-[#161B22] border border-[#30363D] rounded-md p-4">
              <h3 className="text-xs font-medium text-[#8B949E] uppercase tracking-wide mb-3">
                Labels
              </h3>
              <div className="flex flex-wrap gap-1">
                <Badge className="bg-[#1F6FEB] text-white border-0 text-xs">
                  enhancement
                </Badge>
                <Badge className="bg-[#7057FF] text-white border-0 text-xs">
                  auth
                </Badge>
                <Badge className="bg-[#D4A72C] text-white border-0 text-xs">
                  needs-review
                </Badge>
              </div>
            </div>

            {/* Merge Button */}
            <Button className="w-full bg-[#238636] hover:bg-[#2EA043] text-white">
              <GitMerge className="w-4 h-4 mr-2" />
              Merge pull request
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
