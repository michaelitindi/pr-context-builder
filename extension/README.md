# PR Review Context Builder - Browser Extension

A Chrome extension that injects a context panel into GitHub pull request pages, aggregating information from Jira, Slack, Linear, and AI-generated summaries.

## Features

- **AI Summary**: Auto-generated summary of PR purpose and changes
- **Risk Analysis**: Detects potential issues (security, complexity, missing tests)
- **Jira Integration**: Shows linked ticket info, status, and assignee
- **Slack Integration**: Displays relevant thread discussions
- **File Heatmap**: Visual representation of changed files
- **Reviewer Suggestions**: Recommended reviewers based on code ownership

## Installation (Development)

1. **Build the extension** (if using bundled version):
   ```bash
   npm run build:extension
   ```

2. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top right toggle)
   - Click "Load unpacked"
   - Select the `extension/` directory

3. **Configure Backend**:
   - Ensure the backend server is running at `http://localhost:3001`
   - Update `API_BASE_URL` in `background.js` if using a different URL

## File Structure

```
extension/
├── manifest.json       # Chrome extension manifest v3
├── background.js       # Service worker for API calls & auth
├── content.js          # Injected into GitHub PR pages
├── content.css         # Styles for the context panel
├── popup.html          # Extension popup UI
├── popup.css           # Popup styles
├── popup.js            # Popup logic
└── icons/              # Extension icons (need to add)
```

## How It Works

1. **Detection**: Content script detects when user navigates to a GitHub PR page
2. **Auth Check**: Background worker checks if user is authenticated
3. **Context Fetch**: If authenticated, fetches context from backend API
4. **Display**: Renders the context panel alongside GitHub's PR interface

## Permissions

- `storage`: Store auth tokens and settings locally
- `activeTab`: Access the current tab's URL
- `notifications`: Send browser notifications for context updates
- `https://github.com/*`: Inject content script into GitHub
- `https://api.github.com/*`: API calls (for future use)

## Development

### Testing Locally

1. Make changes to extension files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Reload the GitHub PR page

### Debugging

- **Background Script**: Click "Inspect views: service worker" in `chrome://extensions/`
- **Content Script**: Open DevTools on a GitHub PR page, check Console
- **Popup**: Right-click extension icon → "Inspect popup"

## Configuration

Edit `background.js` to configure:

```javascript
const API_BASE_URL = 'http://localhost:3001/api'; // Backend API URL
```

## Building for Production

1. Update `API_BASE_URL` to production backend
2. Add extension icons (16, 32, 48, 128px)
3. Create a ZIP of the extension folder
4. Submit to Chrome Web Store

## Icons Needed

Create PNG icons at these sizes:
- `icons/icon16.png` - Toolbar icon
- `icons/icon32.png` - Windows computers
- `icons/icon48.png` - Extensions management page
- `icons/icon128.png` - Chrome Web Store

Use a simple design with `#58A6FF` (accent blue) on dark background.
