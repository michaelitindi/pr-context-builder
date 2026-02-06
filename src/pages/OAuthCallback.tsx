/**
 * OAuth Callback Handler
 * Handles OAuth callbacks from GitHub, Jira, Slack, and Linear
 */

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI, setAuthToken } from '@/lib/api-client';

export function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing authentication...');

  useEffect(() => {
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const provider = searchParams.get('provider') || determineProvider();

    if (!code) {
      setStatus('error');
      setMessage('No authorization code received');
      return;
    }

    handleCallback(provider, code);
  }, [searchParams]);

  function determineProvider(): string {
    // Determine provider from URL path or state
    const path = window.location.pathname;
    if (path.includes('github')) return 'github';
    if (path.includes('jira')) return 'jira';
    if (path.includes('slack')) return 'slack';
    if (path.includes('linear')) return 'linear';
    return 'github'; // Default
  }

  async function handleCallback(provider: string, code: string) {
    try {
      setMessage(`Connecting ${provider}...`);

      switch (provider) {
        case 'github': {
          const response = await authAPI.handleGitHubCallback(code);
          setAuthToken(response.token);
          setStatus('success');
          setMessage('GitHub connected successfully!');
          break;
        }
        case 'jira': {
          await authAPI.handleJiraCallback(code);
          setStatus('success');
          setMessage('Jira connected successfully!');
          break;
        }
        case 'slack': {
          await authAPI.handleSlackCallback(code);
          setStatus('success');
          setMessage('Slack connected successfully!');
          break;
        }
        case 'linear': {
          await authAPI.handleLinearCallback(code);
          setStatus('success');
          setMessage('Linear connected successfully!');
          break;
        }
        default:
          throw new Error(`Unknown provider: ${provider}`);
      }

      // Redirect back to main app after success
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Authentication failed');
    }
  }

  return (
    <div className="min-h-screen bg-[#0D1117] flex items-center justify-center">
      <div className="bg-[#161B22] border border-[#30363D] rounded-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {status === 'loading' && (
            <>
              <div className="w-12 h-12 border-4 border-[#30363D] border-t-[#58A6FF] rounded-full animate-spin mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-[#C9D1D9] mb-2">
                Authenticating
              </h2>
              <p className="text-sm text-[#8B949E]">{message}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-12 h-12 bg-[#238636] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-[#3FB950] mb-2">
                Success!
              </h2>
              <p className="text-sm text-[#8B949E]">{message}</p>
              <p className="text-xs text-[#6E7681] mt-2">Redirecting...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-12 h-12 bg-[#F85149] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-[#F85149] mb-2">
                Authentication Failed
              </h2>
              <p className="text-sm text-[#8B949E]">{message}</p>
              <button
                onClick={() => navigate('/')}
                className="mt-4 px-4 py-2 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded-md text-sm transition-colors"
              >
                Return to App
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default OAuthCallback;
