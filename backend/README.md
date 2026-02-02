# PR Context Builder - Backend

Express.js backend API for the PR Review Context Builder browser extension.

## Features

- **OAuth Integration**: GitHub, Jira, Slack, and Linear authentication
- **PR Context Aggregation**: Fetches and caches PR data from multiple sources
- **AI-Powered Summaries**: Uses OpenAI to generate PR summaries
- **Risk Analysis**: Automatic risk assessment for code changes
- **Webhook Support**: Real-time updates via GitHub webhooks

## Prerequisites

- Node.js 18+
- PostgreSQL 15+
- npm or yarn

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
# Edit .env with your actual credentials
```

### 3. Start PostgreSQL (Docker)

```bash
docker-compose up db -d
```

### 4. Run Migrations

```bash
psql -d pr_context_builder -f migrations/001_initial_schema.sql
```

Or use Drizzle:
```bash
npm run migrate
```

### 5. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3001`.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/github` | Get GitHub OAuth URL |
| POST | `/api/auth/github/callback` | Handle GitHub OAuth callback |
| GET | `/api/auth/jira` | Get Jira OAuth URL |
| POST | `/api/auth/jira/callback` | Handle Jira OAuth callback |
| GET | `/api/auth/slack` | Get Slack OAuth URL |
| POST | `/api/auth/slack/callback` | Handle Slack OAuth callback |
| GET | `/api/auth/linear` | Get Linear OAuth URL |
| POST | `/api/auth/linear/callback` | Handle Linear OAuth callback |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/auth/connections` | Get connected services |
| DELETE | `/api/auth/connections/:provider` | Disconnect a service |

### Context

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/context/pr` | Get PR context |
| POST | `/api/context/feedback` | Submit AI summary feedback |

### Settings

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings` | Get user settings |
| PATCH | `/api/settings` | Update user settings |

### Webhooks

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhooks/github` | GitHub webhook handler |
| POST | `/api/webhooks/jira` | Jira webhook handler |
| POST | `/api/webhooks/linear` | Linear webhook handler |

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (default: 3001) | No |
| `NODE_ENV` | Environment (development/production) | No |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret for JWT signing | Yes |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | Yes |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | Yes |
| `GITHUB_CALLBACK_URL` | GitHub OAuth callback URL | Yes |
| `JIRA_CLIENT_ID` | Jira OAuth client ID | No |
| `JIRA_CLIENT_SECRET` | Jira OAuth client secret | No |
| `JIRA_CALLBACK_URL` | Jira OAuth callback URL | No |
| `SLACK_CLIENT_ID` | Slack OAuth client ID | No |
| `SLACK_CLIENT_SECRET` | Slack OAuth client secret | No |
| `SLACK_CALLBACK_URL` | Slack OAuth callback URL | No |
| `LINEAR_CLIENT_ID` | Linear OAuth client ID | No |
| `LINEAR_CLIENT_SECRET` | Linear OAuth client secret | No |
| `LINEAR_CALLBACK_URL` | Linear OAuth callback URL | No |
| `OPENAI_API_KEY` | OpenAI API key for summaries | No |
| `FRONTEND_URL` | Frontend URL for CORS | Yes |

## OAuth App Setup

### GitHub

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Set Authorization callback URL to `http://localhost:3001/api/auth/github/callback`
4. Note the Client ID and Client Secret

### Jira

1. Go to [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)
2. Create a new OAuth 2.0 integration
3. Add `read:jira-work` and `read:jira-user` scopes
4. Set callback URL to `http://localhost:3001/api/auth/jira/callback`

### Slack

1. Go to [Slack API Apps](https://api.slack.com/apps)
2. Create a new app
3. Add OAuth scopes: `channels:history`, `channels:read`, `search:read`, `users:read`
4. Set redirect URL to `http://localhost:3001/api/auth/slack/callback`

### Linear

1. Go to [Linear Settings > API](https://linear.app/settings/api)
2. Create a new OAuth application
3. Set callback URL to `http://localhost:3001/api/auth/linear/callback`

## Database Schema

The database includes the following tables:

- `users` - User accounts
- `oauth_tokens` - OAuth tokens for connected services
- `user_settings` - User preferences
- `cached_pr_context` - Cached PR context data
- `summary_feedback` - AI summary feedback
- `audit_log` - Audit trail

## Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
```

### Running with Docker

```bash
docker-compose up --build
```

## Security Considerations

- All OAuth tokens are encrypted at rest
- JWT tokens expire after 7 days
- Rate limiting is enabled (100 requests per 15 minutes)
- CORS is configured for the frontend URL only
- GitHub webhooks are verified using signatures

## License

MIT
