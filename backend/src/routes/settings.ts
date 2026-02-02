import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { userSettings } from '../db/schema.js';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.js';
import { eq } from 'drizzle-orm';
import { logger } from '../utils/logger.js';

const router = Router();

// Get user settings
router.get('/', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    
    let [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);
    
    // Create default settings if none exist
    if (!settings) {
      [settings] = await db
        .insert(userSettings)
        .values({ userId })
        .returning();
    }
    
    res.json({
      notificationsEnabled: settings.notificationsEnabled,
      autoRefreshEnabled: settings.autoRefreshEnabled,
      autoRefreshInterval: settings.autoRefreshInterval,
      contextSources: settings.contextSources,
      theme: settings.theme,
    });
  } catch (error) {
    next(error);
  }
});

// Update user settings
router.patch('/', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const updateSchema = z.object({
      notificationsEnabled: z.boolean().optional(),
      autoRefreshEnabled: z.boolean().optional(),
      autoRefreshInterval: z.number().min(60).max(3600).optional(),
      contextSources: z.array(z.enum(['github', 'jira', 'slack', 'linear'])).optional(),
      theme: z.enum(['light', 'dark', 'system']).optional(),
    });
    
    const updates = updateSchema.parse(req.body);
    
    const [settings] = await db
      .update(userSettings)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(userSettings.userId, userId))
      .returning();
    
    if (!settings) {
      // Create if doesn't exist
      const [newSettings] = await db
        .insert(userSettings)
        .values({ userId, ...updates })
        .returning();
      
      return res.json(newSettings);
    }
    
    res.json({
      notificationsEnabled: settings.notificationsEnabled,
      autoRefreshEnabled: settings.autoRefreshEnabled,
      autoRefreshInterval: settings.autoRefreshInterval,
      contextSources: settings.contextSources,
      theme: settings.theme,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
