import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.ts';
import { z } from 'zod';
import { logAction } from './logs.ts';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

export const authRouter = Router();

const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();
function isRateLimited(ip: string) {
 const now=Date.now(); const entry=loginAttempts.get(ip); if(!entry) return false;
 if(now-entry.lastAttempt>10 * 1000){loginAttempts.delete(ip); return false;}
 return entry.count>=5; }
function recordFailedAttempt(ip:string){ const c=loginAttempts.get(ip)||{count:0,lastAttempt:Date.now()}; loginAttempts.set(ip,{count:c.count+1,lastAttempt:Date.now()}); }


// Validation schema
const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

// Auth middleware
export interface AuthRequest extends Request {
  user?: {
    userId: number;
    username: string;
    role: 'admin' | 'viewer';
  };
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  let token = req.cookies?.token;
  
  // Check Authorization header if no cookie
  if (!token && req.headers.authorization) {
    const parts = req.headers.authorization.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      token = parts[1];
    }
  }

  // Fallback for cases where cookie-parser might not have populated req.cookies
  if (!token && req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').reduce((acc, cookie) => {
      const parts = cookie.trim().split('=');
      if (parts.length === 2) {
        acc[parts[0]] = parts[1];
      }
      return acc;
    }, {} as Record<string, string>);
    token = cookies.token;
  }

  console.log(`[verifyToken] Request to ${req.method} ${req.path}. Token present: ${!!token}`);

  if (!token) {
    console.warn(`[verifyToken] No token provided for ${req.method} ${req.path}`);
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    console.error(`[verifyToken] Token verification failed:`, err);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const isAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  console.log(`[isAdmin] Checking admin role for user:`, req.user);
  if (!req.user) {
    console.warn(`[isAdmin] No user found on request object`);
    return res.status(401).json({ error: 'Unauthorized: User not identified' });
  }
  if (req.user.role !== 'admin') {
    console.warn(`[isAdmin] User ${req.user.username} with role ${req.user.role} denied access to admin route`);
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
};

// Login Route
authRouter.post('/login', async (req, res) => {
  try {
    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) { return res.status(429).json({ error: 'Too many login attempts. Please try again later.' }); }
    const { username, password } = loginSchema.parse(req.body);

    // SQL Injection Prevention: Prepared Statement
    const user = pool.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;

    if (!user || !(await bcrypt.compare(password, user.password))) {
      recordFailedAttempt(ip);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: true, // Always true for iframe compatibility
      sameSite: 'none',
      path: '/',
      maxAge: 3600000, // 1 hour
    });

    res.json({
      token, // Return token for client-side storage
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });

    // Write audit log
    logAction(user.username, 'LOGIN', `User signed in (Role: ${user.role})`);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Logout Route
authRouter.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
  });
  res.json({ message: 'Logged out successfully' });
});

// Session check
authRouter.get('/me', verifyToken, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});
