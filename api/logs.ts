import { Router } from 'express';
import pool from './db.ts';
import type { AuthRequest } from './auth.ts';

export const logsRouter = Router();

/**
 * Logs an action in the database
 */
export function logAction(username: string, action: string, details: string) {
  try {
    const stmt = pool.prepare(`
      INSERT INTO activity_logs (username, action, details)
      VALUES (?, ?, ?)
    `);
    stmt.run(username, action, details);
    console.log(`[Activity Log] ${username} performed ${action}: ${details}`);
  } catch (error) {
    console.error('Failed to write activity log:', error);
  }
}

const adminOnly = (req: AuthRequest, res: any, next: any) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  next();
};

// GET all activity logs (Admin and Viewer)
logsRouter.get('/', adminOnly, (req: AuthRequest, res) => {
  try {
    const rows = pool.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC, id DESC LIMIT 200').all();
    res.json(rows);
  } catch (error) {
    console.error('Fetch logs error:', error);
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});
