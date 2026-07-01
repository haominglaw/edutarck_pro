import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { studentRouter } from './api/students.ts';
import { authRouter, verifyToken } from './api/auth.ts';
import { logsRouter } from './api/logs.ts';

dotenv.config();

import rateLimit from 'express-rate-limit';


async function startServer() {
  const app = express();

  const limiter = rateLimit({
  windowMs: 5 * 1000, // 10 seconds
  max: 50,
  message: {
    error: 'Too many requests. Please try again later.'
  }
});

app.use(limiter);
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/students', verifyToken, studentRouter);
  app.use('/api/logs', verifyToken, logsRouter);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduTrack Pro server running at http://localhost:${PORT}`);
  });
}

startServer();
