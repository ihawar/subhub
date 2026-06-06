import { Router, Response } from 'express';
import { getDb } from '../db';
import { authMiddleware, AuthenticatedRequest } from '../auth';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

const router = Router();

// Apply admin authentication to all user management routes
router.use(authMiddleware as any);

const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  notes: z.string().optional()
});

const updateUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  notes: z.string().optional()
});

// GET /api/users - List users with configuration count
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const db = getDb();
    const users = await db.all(`
      SELECT u.id, u.uuid, u.name, u.notes, u.created_at, u.updated_at, COUNT(c.id) as config_count
      FROM users u
      LEFT JOIN configs c ON u.id = c.user_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    return res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({ error: 'Failed to retrieve users' });
  }
});

// GET /api/users/:id - Get detailed user
router.get('/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const db = getDb();
    const user = await db.get('SELECT * FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    console.error('Error fetching user details:', error);
    return res.status(500).json({ error: 'Failed to retrieve user details' });
  }
});

// POST /api/users - Create user
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  const validation = createUserSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error.errors[0].message });
  }

  const { name, notes } = validation.data;
  const uuid = uuidv4();
  const now = new Date().toISOString();

  try {
    const db = getDb();
    const result = await db.run(
      'INSERT INTO users (uuid, name, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [uuid, name, notes || '', now, now]
    );

    const newUser = await db.get('SELECT * FROM users WHERE id = ?', result.lastID);
    return res.status(201).json(newUser);
  } catch (error) {
    console.error('Error creating user:', error);
    return res.status(500).json({ error: 'Failed to create user' });
  }
});

// PUT /api/users/:id - Update user info
router.put('/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const validation = updateUserSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error.errors[0].message });
  }

  const { name, notes } = validation.data;
  const now = new Date().toISOString();

  try {
    const db = getDb();
    const user = await db.get('SELECT id FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await db.run(
      'UPDATE users SET name = ?, notes = ?, updated_at = ? WHERE id = ?',
      [name, notes || '', now, id]
    );

    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', id);
    return res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).json({ error: 'Failed to update user' });
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const db = getDb();
    const user = await db.get('SELECT id FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Cascade delete of configs is handled automatically by the DB SQLite foreign key ON DELETE CASCADE
    await db.run('DELETE FROM users WHERE id = ?', id);
    return res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;
