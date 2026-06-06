import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file if it exists
dotenv.config();

export const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
export const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
export const JWT_SECRET = process.env.JWT_SECRET || 'subhub-super-secret-key-change-me-in-production';

// Ensure SQLite DB path is set up. In container it might be mounted.
export const DB_PATH = process.env.DATABASE_URL || path.resolve(__dirname, '../../database.sqlite');
