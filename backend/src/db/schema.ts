import { pgTable, uuid, varchar, text, timestamp, boolean, jsonb, integer } from 'drizzle-orm/pg-core';

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// OAuth tokens for connected services
export const oauthTokens = pgTable('oauth_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: varchar('provider', { length: 50 }).notNull(), // 'github', 'jira', 'slack', 'linear'
  accessToken: text('access_token').notNull(),
  refreshToken: text('refresh_token'),
  expiresAt: timestamp('expires_at'),
  scope: text('scope'),
  metadata: jsonb('metadata'), // Provider-specific data (workspace ID, etc.)
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// User settings
export const userSettings = pgTable('user_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  notificationsEnabled: boolean('notifications_enabled').default(true),
  autoRefreshEnabled: boolean('auto_refresh_enabled').default(true),
  autoRefreshInterval: integer('auto_refresh_interval').default(300), // seconds
  contextSources: jsonb('context_sources').default(['github', 'jira', 'slack']),
  theme: varchar('theme', { length: 20 }).default('dark'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Cached PR context (to reduce API calls)
export const cachedPrContext = pgTable('cached_pr_context', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  repoOwner: varchar('repo_owner', { length: 255 }).notNull(),
  repoName: varchar('repo_name', { length: 255 }).notNull(),
  prNumber: integer('pr_number').notNull(),
  contextData: jsonb('context_data').notNull(),
  aiSummary: text('ai_summary'),
  riskScore: varchar('risk_score', { length: 20 }),
  riskFactors: jsonb('risk_factors'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// AI summary feedback for improving quality
export const summaryFeedback = pgTable('summary_feedback', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  prContextId: uuid('pr_context_id').references(() => cachedPrContext.id, { onDelete: 'set null' }),
  repoOwner: varchar('repo_owner', { length: 255 }).notNull(),
  repoName: varchar('repo_name', { length: 255 }).notNull(),
  prNumber: integer('pr_number').notNull(),
  rating: integer('rating').notNull(), // 1 = thumbs down, 5 = thumbs up
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Audit log for tracking important actions
export const auditLog = pgTable('audit_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: varchar('action', { length: 100 }).notNull(),
  resource: varchar('resource', { length: 100 }).notNull(),
  resourceId: varchar('resource_id', { length: 255 }),
  metadata: jsonb('metadata'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type OAuthToken = typeof oauthTokens.$inferSelect;
export type NewOAuthToken = typeof oauthTokens.$inferInsert;
export type UserSettings = typeof userSettings.$inferSelect;
export type NewUserSettings = typeof userSettings.$inferInsert;
export type CachedPrContext = typeof cachedPrContext.$inferSelect;
export type NewCachedPrContext = typeof cachedPrContext.$inferInsert;
export type SummaryFeedback = typeof summaryFeedback.$inferSelect;
export type NewSummaryFeedback = typeof summaryFeedback.$inferInsert;
