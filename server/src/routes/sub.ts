import { Router, Request, Response } from 'express';
import { getDb } from '../db';

const router = Router();

// GET /sub/:uuid - Returns all configs for that user, one per line (public endpoint)
router.get('/:uuid', async (req: Request, res: Response) => {
  const { uuid } = req.params;
  try {
    const db = getDb();
    
    // Find the user by uuid
    const user = await db.get('SELECT id FROM users WHERE uuid = ?', uuid);
    if (!user) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(404).send('Subscription user not found');
    }

    // Retrieve configs
    const configs = await db.all('SELECT uri FROM configs WHERE user_id = ? ORDER BY id ASC', user.id);
    const content = configs.map(c => c.uri).join('\n');

    // Return plain-text list of URIs
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    return res.send(content);
  } catch (error) {
    console.error('Subscription endpoint error:', error);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(500).send('Internal Server Error');
  }
});

export default router;
