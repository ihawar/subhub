import { Router, Request, Response } from 'express';
import { ADMIN_USERNAME, ADMIN_PASSWORD } from '../config';
import { generateToken } from '../auth';
import { z } from 'zod';

const router = Router();

const loginSchema = z.object({
  username: z.string().nonempty({ message: 'Username is required' }),
  password: z.string().nonempty({ message: 'Password is required' })
});

router.post('/login', (req: Request, res: Response) => {
  const validation = loginSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const { username, password } = validation.data;

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = generateToken(username);
    return res.json({ token, username });
  }

  return res.status(401).json({ error: 'Invalid username or password' });
});

export default router;
