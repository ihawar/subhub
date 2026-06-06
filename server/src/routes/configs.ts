import { Router, Response } from 'express';
import { getDb } from '../db';
import { authMiddleware, AuthenticatedRequest } from '../auth';
import { z } from 'zod';

const router = Router();

// Apply admin authentication to all configs routes
router.use(authMiddleware as any);

const updateConfigsSchema = z.object({
  configs: z.array(z.string())
});

// GET /api/users/:id/configs - Fetch all configs for a specific user
router.get('/:id/configs', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const db = getDb();
    const user = await db.get('SELECT id FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const configs = await db.all('SELECT * FROM configs WHERE user_id = ? ORDER BY id ASC', id);
    return res.json(configs);
  } catch (error) {
    console.error('Error fetching user configs:', error);
    return res.status(500).json({ error: 'Failed to retrieve user configurations' });
  }
});

// PUT /api/users/:id/configs - Overwrite configurations for a user
router.put('/:id/configs', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const validation = updateConfigsSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ error: 'Payload must contain a "configs" array of strings' });
  }

  const { configs } = validation.data;
  const now = new Date().toISOString();

  try {
    const db = getDb();
    const user = await db.get('SELECT id FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Wrap operations in transaction
    await db.run('BEGIN TRANSACTION');

    try {
      // Remove old configurations
      await db.run('DELETE FROM configs WHERE user_id = ?', id);

      // Insert new ones
      for (const uri of configs) {
        const trimmedUri = uri.trim();
        if (trimmedUri) {
          await db.run(
            'INSERT INTO configs (user_id, uri, created_at) VALUES (?, ?, ?)',
            [id, trimmedUri, now]
          );
        }
      }

      // Update user timestamp
      await db.run('UPDATE users SET updated_at = ? WHERE id = ?', [now, id]);

      await db.run('COMMIT');
    } catch (err) {
      await db.run('ROLLBACK');
      throw err;
    }

    const updatedConfigs = await db.all('SELECT * FROM configs WHERE user_id = ? ORDER BY id ASC', id);
    return res.json(updatedConfigs);
  } catch (error) {
    console.error('Error saving configs:', error);
    return res.status(500).json({ error: 'Failed to save configurations' });
  }
});

export default router;
