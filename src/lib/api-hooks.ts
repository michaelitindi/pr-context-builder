/**
 * React hooks for API interactions
 * Provides easy-to-use hooks for components to interact with the backend
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  authAPI, 
  contextAPI, 
  settingsAPI, 
  healthAPI,
  getAuthToken,
  type User,
  type Connection,
  type UserSettings,
  type PRContext,
  APIError,
} from './api-client';

// Auth Hook
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const userData = await authAPI.getCurrentUser();
      setUser(userData);
    } catch (err) {
      if (err instanceof APIError && err.statusCode === 401) {
        authAPI.logout();
      }
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const loginWithGitHub = useCallback(async () => {
    try {
      const { url } = await authAPI.getGitHubAuthUrl();
      // In a real extension, this would open a popup or new tab
      window.location.href = url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initiate login');
    }
  }, []);

  const logout = useCallback(() => {
    authAPI.logout();
    setUser(null);
  }, []);

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    loginWithGitHub,
    logout,
    refresh: checkAuth,
  };
}

// Connections Hook
export function useConnections() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConnections = useCallback(async () => {
    try {
      setLoading(true);
      const data = await authAPI.getConnections();
      setConnections(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch connections');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const connectProvider = useCallback(async (provider: 'jira' | 'slack' | 'linear') => {
    try {
      let url: string;
      switch (provider) {
        case 'jira':
          url = (await authAPI.getJiraAuthUrl()).url;
          break;
        case 'slack':
          url = (await authAPI.getSlackAuthUrl()).url;
          break;
        case 'linear':
          url = (await authAPI.getLinearAuthUrl()).url;
          break;
      }
      window.location.href = url;
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to connect ${provider}`);
    }
  }, []);

  const disconnectProvider = useCallback(async (provider: string) => {
    try {
      await authAPI.disconnectProvider(provider);
      await fetchConnections();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to disconnect ${provider}`);
    }
  }, [fetchConnections]);

  return {
    connections,
    loading,
    error,
    connectProvider,
    disconnectProvider,
    refresh: fetchConnections,
  };
}

// Settings Hook
export function useSettings() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await settingsAPI.getSettings();
      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = useCallback(async (updates: Partial<UserSettings>) => {
    try {
      setSaving(true);
      const updated = await settingsAPI.updateSettings(updates);
      setSettings(updated);
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    settings,
    loading,
    error,
    saving,
    updateSettings,
    refresh: fetchSettings,
  };
}

// PR Context Hook
export function usePRContext(owner?: string, repo?: string, prNumber?: number) {
  const [context, setContext] = useState<PRContext | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContext = useCallback(async (forceRefresh = false) => {
    if (!owner || !repo || !prNumber) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await contextAPI.getPRContext(owner, repo, prNumber, forceRefresh);
      setContext(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch PR context';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [owner, repo, prNumber]);

  useEffect(() => {
    if (owner && repo && prNumber) {
      fetchContext();
    }
  }, [owner, repo, prNumber, fetchContext]);

  const submitFeedback = useCallback(async (rating: number, comment?: string) => {
    if (!owner || !repo || !prNumber) {
      throw new Error('PR details not available');
    }

    try {
      await contextAPI.submitFeedback(owner, repo, prNumber, rating, comment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit feedback');
      throw err;
    }
  }, [owner, repo, prNumber]);

  return {
    context,
    loading,
    error,
    fetchContext,
    refresh: () => fetchContext(true),
    submitFeedback,
  };
}

// Health Check Hook
export function useHealthCheck() {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [lastCheck, setLastCheck] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const response = await healthAPI.check();
      setHealthy(response.status === 'healthy');
      setLastCheck(response.timestamp);
    } catch {
      setHealthy(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    // Check health every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  return { healthy, lastCheck, checkHealth };
}
