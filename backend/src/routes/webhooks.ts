import { Router } from 'express';
import crypto from 'crypto';
import { db } from '../db/index.js';
import { cachedPrContext } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { logger } from '../utils/logger.js';

const router = Router();

// Verify GitHub webhook signature
function verifyGitHubSignature(payload: string, signature: string): boolean {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) return false;
  
  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

// GitHub webhook handler
router.post('/github', async (req, res, next) => {
  try {
    const signature = req.headers['x-hub-signature-256'] as string;
    const event = req.headers['x-github-event'] as string;
    
    // Verify signature if secret is configured
    if (process.env.GITHUB_WEBHOOK_SECRET) {
      const payload = JSON.stringify(req.body);
      if (!signature || !verifyGitHubSignature(payload, signature)) {
        logger.warn('Invalid GitHub webhook signature');
        return res.status(401).json({ error: 'Invalid signature' });
      }
    }
    
    logger.info(`Received GitHub webhook: ${event}`);
    
    // Handle PR events
    if (event === 'pull_request') {
      const { action, pull_request, repository } = req.body;
      
      if (['opened', 'synchronize', 'edited', 'closed'].includes(action)) {
        // Invalidate cache for this PR
        await db
          .delete(cachedPrContext)
          .where(and(
            eq(cachedPrContext.repoOwner, repository.owner.login),
            eq(cachedPrContext.repoName, repository.name),
            eq(cachedPrContext.prNumber, pull_request.number)
          ));
        
        logger.info(`Invalidated cache for ${repository.full_name}#${pull_request.number}`);
      }
    }
    
    // Handle push events (might affect open PRs)
    if (event === 'push') {
      const { repository, ref } = req.body;
      const branch = ref.replace('refs/heads/', '');
      
      // Could invalidate caches for PRs targeting this branch
      logger.info(`Push to ${repository.full_name}:${branch}`);
    }
    
    res.json({ received: true });
  } catch (error) {
    next(error);
  }
});

// Jira webhook handler
router.post('/jira', async (req, res, next) => {
  try {
    const { webhookEvent, issue } = req.body;
    
    logger.info(`Received Jira webhook: ${webhookEvent}`);
    
    // Could invalidate caches that reference this issue
    // This would require more sophisticated cache management
    
    res.json({ received: true });
  } catch (error) {
    next(error);
  }
});

// Linear webhook handler
router.post('/linear', async (req, res, next) => {
  try {
    const { action, type, data } = req.body;
    
    logger.info(`Received Linear webhook: ${type}.${action}`);
    
    // Could invalidate caches that reference this issue
    
    res.json({ received: true });
  } catch (error) {
    next(error);
  }
});

export default router;
