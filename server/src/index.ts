import express from 'express';
import cors from 'cors';
import { PORT } from './config';
import { initDb } from './db';
import authRouter from './routes/auth';
import usersRouter from './routes/users';
import configsRouter from './routes/configs';
import subRouter from './routes/sub';

async function startServer() {
  // Initialize Database
  await initDb();

  const app = express();

  // Enable CORS & JSON parsing
  app.use(cors({
    origin: '*', // Enable open cors, configurable for production
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  app.use(express.json());

  // Healthcheck endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  // Root redirection/help page
  app.get('/', (req, res) => {
    res.send('SubHub API Server is running. Please access the admin dashboard at: http://localhost:5173');
  });

  // REST API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/users', configsRouter); // Mounts /api/users/:id/configs

  // Public subscription endpoint (/sub/:uuid)
  app.use('/sub', subRouter);

  // Global error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SubHub Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
