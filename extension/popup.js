// PR Context Builder - Popup Script

document.addEventListener('DOMContentLoaded', init);

async function init() {
  const content = document.getElementById('popup-content');
  content.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_AUTH_STATUS' });
    
    if (response.authenticated) {
      renderAuthenticatedState(content, response.user);
    } else {
      renderUnauthenticatedState(content);
    }
  } catch (error) {
    console.error('Failed to get auth status:', error);
    renderUnauthenticatedState(content);
  }
}

function renderUnauthenticatedState(container) {
  container.innerHTML = `
    <div class="auth-section">
      <div class="auth-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
      </div>
      <h3>Connect to Get Started</h3>
      <p>Sign in with GitHub to enable PR context aggregation.</p>
      <button class="btn btn-primary" id="btn-signin">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
        </svg>
        Sign in with GitHub
      </button>
    </div>
    <div class="popup-links">
      <a href="https://github.com/your-repo" target="_blank">Documentation</a>
      <a href="https://github.com/your-repo/issues" target="_blank">Report Issue</a>
    </div>
  `;

  document.getElementById('btn-signin').addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ type: 'START_OAUTH', provider: 'github' });
    window.close();
  });
}

function renderAuthenticatedState(container, user) {
  container.innerHTML = `
    <div class="status-section">
      <div class="user-info">
        <img src="${user.avatarUrl || 'https://github.com/ghost.png'}" alt="${user.name}" class="user-avatar" />
        <div class="user-details">
          <div class="user-name">${escapeHtml(user.name || user.login)}</div>
          <div class="user-email">${escapeHtml(user.email || user.login)}</div>
        </div>
      </div>

      <div class="connections">
        <h4>Connected Services</h4>
        <div class="connection-list">
          <div class="connection-item">
            <svg class="connection-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            <span class="connection-name">GitHub</span>
            <span class="connection-status connected"></span>
          </div>
          <div class="connection-item">
            <svg class="connection-icon" viewBox="0 0 24 24" fill="#0052CC">
              <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.005-1.005zm5.723-5.756H5.736a5.215 5.215 0 0 0 5.215 5.214h2.129v2.058a5.218 5.218 0 0 0 5.215 5.214V6.758a1.001 1.001 0 0 0-1.001-1.001zM23.013 0H11.455a5.215 5.215 0 0 0 5.215 5.215h2.129v2.057A5.215 5.215 0 0 0 24 12.483V1.005A1.005 1.005 0 0 0 23.013 0z"/>
            </svg>
            <span class="connection-name">Jira</span>
            <span class="connection-status ${user.jiraConnected ? 'connected' : 'disconnected'}"></span>
          </div>
          <div class="connection-item">
            <svg class="connection-icon" viewBox="0 0 24 24" fill="#E01E5A">
              <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"/>
            </svg>
            <span class="connection-name">Slack</span>
            <span class="connection-status ${user.slackConnected ? 'connected' : 'disconnected'}"></span>
          </div>
          <div class="connection-item">
            <svg class="connection-icon" viewBox="0 0 24 24" fill="#5E6AD2">
              <path d="M3 3h18v18H3V3zm16.5 16.5v-15h-15v15h15zM9 9h6v6H9V9z"/>
            </svg>
            <span class="connection-name">Linear</span>
            <span class="connection-status ${user.linearConnected ? 'connected' : 'disconnected'}"></span>
          </div>
        </div>
      </div>

      <div class="footer-actions">
        <button class="btn btn-danger" id="btn-signout">Sign Out</button>
      </div>
    </div>
    <div class="popup-links">
      <a href="https://github.com/your-repo" target="_blank">Documentation</a>
      <a href="https://github.com/your-repo/issues" target="_blank">Report Issue</a>
    </div>
  `;

  document.getElementById('btn-signout').addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ type: 'LOGOUT' });
    init(); // Refresh the popup
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}
