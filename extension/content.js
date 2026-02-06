// PR Review Context Builder - Content Script
// Injected into GitHub PR pages

(function() {
  'use strict';

  const PANEL_ID = 'pr-context-panel';
  const PANEL_WIDTH = 380;

  let currentPRInfo = null;
  let panelVisible = false;
  let contextData = null;

  // Initialize when DOM is ready
  init();

  function init() {
    // Check if we're on a PR page
    const prInfo = extractPRInfo();
    if (!prInfo) {
      return;
    }

    currentPRInfo = prInfo;
    console.log('PR Context Builder: Detected PR', prInfo);

    // Create and inject the panel
    injectPanel();

    // Load context data
    loadContext();

    // Listen for URL changes (SPA navigation)
    observeURLChanges();
  }

  function extractPRInfo() {
    const match = window.location.pathname.match(/^\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
    if (!match) {
      return null;
    }

    return {
      owner: match[1],
      repo: match[2],
      prNumber: parseInt(match[3], 10),
    };
  }

  function injectPanel() {
    // Remove existing panel if any
    const existing = document.getElementById(PANEL_ID);
    if (existing) {
      existing.remove();
    }

    // Create panel container
    const panel = document.createElement('div');
    panel.id = PANEL_ID;
    panel.innerHTML = getPanelHTML();
    document.body.appendChild(panel);

    // Add event listeners
    setupEventListeners(panel);

    // Animate in
    requestAnimationFrame(() => {
      panel.classList.add('visible');
      panelVisible = true;
    });
  }

  function getPanelHTML() {
    return `
      <div class="prc-panel">
        <div class="prc-header">
          <div class="prc-title">
            <svg class="prc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M12 16v-4"></path>
              <path d="M12 8h.01"></path>
            </svg>
            <span>PR Context</span>
          </div>
          <div class="prc-actions">
            <button class="prc-btn prc-btn-icon" id="prc-refresh" title="Refresh">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 4v6h-6"></path>
                <path d="M1 20v-6h6"></path>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
              </svg>
            </button>
            <button class="prc-btn prc-btn-icon" id="prc-settings" title="Settings">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </button>
            <button class="prc-btn prc-btn-icon" id="prc-close" title="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
        <div class="prc-content" id="prc-content">
          ${getSkeletonHTML()}
        </div>
      </div>
      <div class="prc-toggle" id="prc-toggle" title="Toggle Context Panel">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 16v-4"></path>
          <path d="M12 8h.01"></path>
        </svg>
      </div>
    `;
  }

  function getSkeletonHTML() {
    return `
      <div class="prc-skeleton">
        <div class="prc-skeleton-section">
          <div class="prc-skeleton-header"></div>
          <div class="prc-skeleton-line"></div>
          <div class="prc-skeleton-line short"></div>
        </div>
        <div class="prc-skeleton-section">
          <div class="prc-skeleton-header"></div>
          <div class="prc-skeleton-line"></div>
          <div class="prc-skeleton-line"></div>
          <div class="prc-skeleton-line short"></div>
        </div>
        <div class="prc-skeleton-section">
          <div class="prc-skeleton-header"></div>
          <div class="prc-skeleton-line"></div>
          <div class="prc-skeleton-line short"></div>
        </div>
      </div>
    `;
  }

  function setupEventListeners(panel) {
    // Close button
    panel.querySelector('#prc-close').addEventListener('click', () => {
      panel.classList.remove('visible');
      panelVisible = false;
    });

    // Toggle button
    panel.querySelector('#prc-toggle').addEventListener('click', () => {
      panel.classList.toggle('visible');
      panelVisible = !panelVisible;
    });

    // Refresh button
    panel.querySelector('#prc-refresh').addEventListener('click', () => {
      loadContext(true);
    });

    // Settings button
    panel.querySelector('#prc-settings').addEventListener('click', () => {
      showSettings();
    });
  }

  async function loadContext(forceRefresh = false) {
    const contentEl = document.getElementById('prc-content');
    if (!contentEl) return;

    contentEl.innerHTML = getSkeletonHTML();

    const messageType = forceRefresh ? 'REFRESH_CONTEXT' : 'GET_PR_CONTEXT';
    
    try {
      const response = await chrome.runtime.sendMessage({
        type: messageType,
        owner: currentPRInfo.owner,
        repo: currentPRInfo.repo,
        prNumber: currentPRInfo.prNumber,
      });

      if (response.needsAuth) {
        contentEl.innerHTML = getAuthPromptHTML();
        setupAuthListeners();
        return;
      }

      if (response.error) {
        contentEl.innerHTML = getErrorHTML(response.error);
        return;
      }

      contextData = response.data;
      contentEl.innerHTML = getContextHTML(contextData);
      setupContextListeners();
    } catch (error) {
      console.error('Failed to load context:', error);
      contentEl.innerHTML = getErrorHTML('Failed to load context');
    }
  }

  function getAuthPromptHTML() {
    return `
      <div class="prc-auth-prompt">
        <div class="prc-auth-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
        <h3>Connect Your Accounts</h3>
        <p>Sign in to fetch context from your connected services.</p>
        <button class="prc-btn prc-btn-primary" id="prc-auth-github">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
          </svg>
          Sign in with GitHub
        </button>
      </div>
    `;
  }

  function setupAuthListeners() {
    const authBtn = document.getElementById('prc-auth-github');
    if (authBtn) {
      authBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'START_OAUTH', provider: 'github' });
      });
    }
  }

  function getErrorHTML(error) {
    return `
      <div class="prc-error">
        <div class="prc-error-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <h3>Something went wrong</h3>
        <p>${escapeHtml(error)}</p>
        <button class="prc-btn prc-btn-secondary" id="prc-retry">
          Try Again
        </button>
      </div>
    `;
  }

  function getContextHTML(data) {
    return `
      ${data.aiSummary ? getAISummaryHTML(data.aiSummary) : ''}
      ${data.risks && data.risks.length > 0 ? getRiskHTML(data.risks, data.overallRiskLevel) : ''}
      ${data.jiraTicket ? getJiraHTML(data.jiraTicket) : ''}
      ${data.slackThreads && data.slackThreads.length > 0 ? getSlackHTML(data.slackThreads) : ''}
      ${data.fileChanges && data.fileChanges.length > 0 ? getFileHeatmapHTML(data.fileChanges) : ''}
      ${data.suggestedReviewers && data.suggestedReviewers.length > 0 ? getReviewersHTML(data.suggestedReviewers) : ''}
    `;
  }

  function getAISummaryHTML(summary) {
    return `
      <div class="prc-section" data-section="summary">
        <div class="prc-section-header">
          <div class="prc-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a10 10 0 1 0 10 10H12V2z"></path>
              <path d="M12 2a10 10 0 0 1 10 10"></path>
            </svg>
            <span>AI Summary</span>
          </div>
          <button class="prc-btn prc-btn-icon prc-copy" data-copy="${escapeHtml(summary)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>
        <div class="prc-section-content">
          <p class="prc-summary-text">${escapeHtml(summary)}</p>
          <div class="prc-feedback">
            <span>Was this helpful?</span>
            <button class="prc-btn prc-btn-icon prc-feedback-btn" data-feedback="positive">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
              </svg>
            </button>
            <button class="prc-btn prc-btn-icon prc-feedback-btn" data-feedback="negative">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function getRiskHTML(risks, overallLevel) {
    const levelColors = {
      low: '#3FB950',
      medium: '#D29922',
      high: '#F85149',
    };
    const color = levelColors[overallLevel] || levelColors.medium;

    return `
      <div class="prc-section" data-section="risks">
        <div class="prc-section-header">
          <div class="prc-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            <span>Risk Analysis</span>
          </div>
          <span class="prc-risk-badge prc-risk-${overallLevel}">${overallLevel.toUpperCase()}</span>
        </div>
        <div class="prc-section-content">
          <div class="prc-risks-list">
            ${risks.map(risk => `
              <div class="prc-risk-item">
                <span class="prc-risk-type">${escapeHtml(risk.type)}</span>
                <p class="prc-risk-description">${escapeHtml(risk.description)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function getJiraHTML(ticket) {
    return `
      <div class="prc-section" data-section="jira">
        <div class="prc-section-header">
          <div class="prc-section-title">
            <svg viewBox="0 0 24 24" fill="#0052CC">
              <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.005-1.005zm5.723-5.756H5.736a5.215 5.215 0 0 0 5.215 5.214h2.129v2.058a5.218 5.218 0 0 0 5.215 5.214V6.758a1.001 1.001 0 0 0-1.001-1.001zM23.013 0H11.455a5.215 5.215 0 0 0 5.215 5.215h2.129v2.057A5.215 5.215 0 0 0 24 12.483V1.005A1.005 1.005 0 0 0 23.013 0z"/>
            </svg>
            <span>Jira Ticket</span>
          </div>
          <button class="prc-btn prc-btn-icon prc-copy" data-copy="${escapeHtml(ticket.key)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>
        <div class="prc-section-content">
          <a href="${escapeHtml(ticket.url)}" target="_blank" class="prc-jira-card">
            <div class="prc-jira-header">
              <span class="prc-jira-key">${escapeHtml(ticket.key)}</span>
              <span class="prc-jira-status prc-status-${ticket.status.toLowerCase().replace(/\s+/g, '-')}">${escapeHtml(ticket.status)}</span>
            </div>
            <h4 class="prc-jira-title">${escapeHtml(ticket.summary)}</h4>
            ${ticket.assignee ? `
              <div class="prc-jira-assignee">
                <img src="${escapeHtml(ticket.assignee.avatarUrl)}" alt="${escapeHtml(ticket.assignee.name)}" class="prc-avatar" />
                <span>${escapeHtml(ticket.assignee.name)}</span>
              </div>
            ` : ''}
          </a>
        </div>
      </div>
    `;
  }

  function getSlackHTML(threads) {
    return `
      <div class="prc-section" data-section="slack">
        <div class="prc-section-header">
          <div class="prc-section-title">
            <svg viewBox="0 0 24 24" fill="#E01E5A">
              <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"/>
            </svg>
            <span>Slack Threads</span>
          </div>
        </div>
        <div class="prc-section-content">
          <div class="prc-slack-threads">
            ${threads.map(thread => `
              <a href="${escapeHtml(thread.url)}" target="_blank" class="prc-slack-thread">
                <div class="prc-slack-channel">#${escapeHtml(thread.channel)}</div>
                <p class="prc-slack-preview">${escapeHtml(thread.preview)}</p>
                <div class="prc-slack-meta">
                  <span class="prc-slack-time">${formatTime(thread.timestamp)}</span>
                  <span class="prc-slack-replies">${thread.replyCount} replies</span>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function getFileHeatmapHTML(files) {
    const maxChanges = Math.max(...files.map(f => f.additions + f.deletions));

    return `
      <div class="prc-section" data-section="files">
        <div class="prc-section-header">
          <div class="prc-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            <span>File Changes</span>
          </div>
          <span class="prc-file-count">${files.length} files</span>
        </div>
        <div class="prc-section-content">
          <div class="prc-file-list">
            ${files.slice(0, 10).map(file => {
              const intensity = (file.additions + file.deletions) / maxChanges;
              return `
                <div class="prc-file-item" data-file="${escapeHtml(file.path)}">
                  <div class="prc-file-bar" style="width: ${intensity * 100}%"></div>
                  <span class="prc-file-name">${escapeHtml(file.path.split('/').pop())}</span>
                  <span class="prc-file-changes">
                    <span class="prc-additions">+${file.additions}</span>
                    <span class="prc-deletions">-${file.deletions}</span>
                  </span>
                </div>
              `;
            }).join('')}
            ${files.length > 10 ? `<div class="prc-file-more">+${files.length - 10} more files</div>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function getReviewersHTML(reviewers) {
    return `
      <div class="prc-section" data-section="reviewers">
        <div class="prc-section-header">
          <div class="prc-section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            <span>Suggested Reviewers</span>
          </div>
        </div>
        <div class="prc-section-content">
          <div class="prc-reviewers">
            ${reviewers.map(reviewer => `
              <button class="prc-reviewer-chip" data-username="${escapeHtml(reviewer.username)}">
                <img src="${escapeHtml(reviewer.avatarUrl)}" alt="${escapeHtml(reviewer.name)}" class="prc-avatar" />
                <span>${escapeHtml(reviewer.name)}</span>
                <span class="prc-reviewer-reason">${escapeHtml(reviewer.reason)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function setupContextListeners() {
    // Copy buttons
    document.querySelectorAll('.prc-copy').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const text = btn.dataset.copy;
        navigator.clipboard.writeText(text).then(() => {
          showToast('Copied to clipboard');
        });
      });
    });

    // Feedback buttons
    document.querySelectorAll('.prc-feedback-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const feedback = btn.dataset.feedback;
        chrome.runtime.sendMessage({
          type: 'SEND_FEEDBACK',
          prId: `${currentPRInfo.owner}/${currentPRInfo.repo}/${currentPRInfo.prNumber}`,
          feedbackType: feedback,
        });
        showToast('Thanks for your feedback!');
      });
    });

    // File items - scroll to file in diff
    document.querySelectorAll('.prc-file-item').forEach(item => {
      item.addEventListener('click', () => {
        const filePath = item.dataset.file;
        const fileEl = document.querySelector(`[data-path="${filePath}"]`);
        if (fileEl) {
          fileEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Section collapse
    document.querySelectorAll('.prc-section-header').forEach(header => {
      header.addEventListener('click', () => {
        const section = header.closest('.prc-section');
        section.classList.toggle('collapsed');
      });
    });

    // Retry button
    const retryBtn = document.getElementById('prc-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => loadContext(true));
    }
  }

  function showSettings() {
    // TODO: Implement settings panel
    showToast('Settings coming soon');
  }

  function showToast(message) {
    const existing = document.querySelector('.prc-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'prc-toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('visible'));

    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 200);
    }, 2000);
  }

  function observeURLChanges() {
    let lastURL = window.location.href;

    const observer = new MutationObserver(() => {
      if (window.location.href !== lastURL) {
        lastURL = window.location.href;
        handleURLChange();
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  function handleURLChange() {
    const prInfo = extractPRInfo();
    
    if (!prInfo) {
      // No longer on PR page, remove panel
      const panel = document.getElementById(PANEL_ID);
      if (panel) panel.remove();
      currentPRInfo = null;
      return;
    }

    if (prInfo.owner !== currentPRInfo?.owner ||
        prInfo.repo !== currentPRInfo?.repo ||
        prInfo.prNumber !== currentPRInfo?.prNumber) {
      // Different PR, reload context
      currentPRInfo = prInfo;
      loadContext();
    }
  }

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
})();
