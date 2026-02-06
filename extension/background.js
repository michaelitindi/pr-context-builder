// PR Review Context Builder - Background Service Worker

const API_BASE_URL = 'http://localhost:3001/api';

// Storage keys
const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_SETTINGS: 'user_settings',
  CACHED_CONTEXTS: 'cached_contexts',
};

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse);
  return true; // Keep the message channel open for async response
});

async function handleMessage(message, sender) {
  switch (message.type) {
    case 'GET_PR_CONTEXT':
      return await fetchPRContext(message.owner, message.repo, message.prNumber);
    
    case 'GET_AUTH_STATUS':
      return await getAuthStatus();
    
    case 'START_OAUTH':
      return await startOAuth(message.provider);
    
    case 'LOGOUT':
      return await logout();
    
    case 'GET_SETTINGS':
      return await getSettings();
    
    case 'SAVE_SETTINGS':
      return await saveSettings(message.settings);
    
    case 'SEND_FEEDBACK':
      return await sendFeedback(message.prId, message.feedbackType);
    
    case 'REFRESH_CONTEXT':
      return await refreshContext(message.owner, message.repo, message.prNumber);
    
    default:
      return { error: 'Unknown message type' };
  }
}

// Fetch PR context from backend
async function fetchPRContext(owner, repo, prNumber) {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { error: 'Not authenticated', needsAuth: true };
    }

    // Check cache first
    const cacheKey = `${owner}/${repo}/${prNumber}`;
    const cached = await getCachedContext(cacheKey);
    if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
      return { success: true, data: cached.data };
    }

    const response = await fetch(
      `${API_BASE_URL}/context/pr/${owner}/${repo}/${prNumber}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.status === 401) {
      await clearAuthToken();
      return { error: 'Session expired', needsAuth: true };
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Cache the response
    await cacheContext(cacheKey, data);
    
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching PR context:', error);
    return { error: error.message };
  }
}

// Refresh context (bypass cache)
async function refreshContext(owner, repo, prNumber) {
  const cacheKey = `${owner}/${repo}/${prNumber}`;
  await clearCachedContext(cacheKey);
  return await fetchPRContext(owner, repo, prNumber);
}

// Auth status check
async function getAuthStatus() {
  const token = await getAuthToken();
  if (!token) {
    return { authenticated: false };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const user = await response.json();
      return { authenticated: true, user };
    } else {
      await clearAuthToken();
      return { authenticated: false };
    }
  } catch (error) {
    return { authenticated: false, error: error.message };
  }
}

// Start OAuth flow
async function startOAuth(provider) {
  const authUrl = `${API_BASE_URL}/auth/${provider}`;
  
  // Open OAuth popup
  chrome.tabs.create({ url: authUrl }, (tab) => {
    // Listen for the callback
    chrome.tabs.onUpdated.addListener(function listener(tabId, changeInfo, updatedTab) {
      if (tabId === tab.id && changeInfo.url) {
        const url = new URL(changeInfo.url);
        if (url.pathname === '/auth/callback') {
          const token = url.searchParams.get('token');
          if (token) {
            setAuthToken(token);
            chrome.tabs.remove(tabId);
          }
          chrome.tabs.onUpdated.removeListener(listener);
        }
      }
    });
  });

  return { success: true };
}

// Logout
async function logout() {
  await clearAuthToken();
  await chrome.storage.local.remove([STORAGE_KEYS.USER_SETTINGS, STORAGE_KEYS.CACHED_CONTEXTS]);
  return { success: true };
}

// Settings management
async function getSettings() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.USER_SETTINGS);
  return result[STORAGE_KEYS.USER_SETTINGS] || getDefaultSettings();
}

async function saveSettings(settings) {
  await chrome.storage.local.set({ [STORAGE_KEYS.USER_SETTINGS]: settings });
  
  // Also sync to backend if authenticated
  const token = await getAuthToken();
  if (token) {
    try {
      await fetch(`${API_BASE_URL}/settings`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });
    } catch (error) {
      console.error('Failed to sync settings to backend:', error);
    }
  }
  
  return { success: true };
}

function getDefaultSettings() {
  return {
    enableJira: true,
    enableSlack: true,
    enableLinear: true,
    enableAISummary: true,
    enableRiskAnalysis: true,
    enableNotifications: false,
    autoRefresh: true,
    refreshInterval: 5,
  };
}

// Feedback
async function sendFeedback(prId, feedbackType) {
  const token = await getAuthToken();
  if (!token) {
    return { error: 'Not authenticated' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/feedback`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prId, feedbackType }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
}

// Token management
async function getAuthToken() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.AUTH_TOKEN);
  return result[STORAGE_KEYS.AUTH_TOKEN];
}

async function setAuthToken(token) {
  await chrome.storage.local.set({ [STORAGE_KEYS.AUTH_TOKEN]: token });
}

async function clearAuthToken() {
  await chrome.storage.local.remove(STORAGE_KEYS.AUTH_TOKEN);
}

// Cache management
async function getCachedContext(key) {
  const result = await chrome.storage.local.get(STORAGE_KEYS.CACHED_CONTEXTS);
  const cache = result[STORAGE_KEYS.CACHED_CONTEXTS] || {};
  return cache[key];
}

async function cacheContext(key, data) {
  const result = await chrome.storage.local.get(STORAGE_KEYS.CACHED_CONTEXTS);
  const cache = result[STORAGE_KEYS.CACHED_CONTEXTS] || {};
  cache[key] = { data, timestamp: Date.now() };
  await chrome.storage.local.set({ [STORAGE_KEYS.CACHED_CONTEXTS]: cache });
}

async function clearCachedContext(key) {
  const result = await chrome.storage.local.get(STORAGE_KEYS.CACHED_CONTEXTS);
  const cache = result[STORAGE_KEYS.CACHED_CONTEXTS] || {};
  delete cache[key];
  await chrome.storage.local.set({ [STORAGE_KEYS.CACHED_CONTEXTS]: cache });
}

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('PR Review Context Builder installed');
  }
});
