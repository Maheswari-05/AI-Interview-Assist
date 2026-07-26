import express, { Express, Request, Response } from 'express';
import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resume.js';
import interviewRoutes from './routes/interview.js';
import evaluationRoutes from './routes/evaluation.js';
import analyticsRoutes from './routes/analytics.js';
import sessionsRoutes from './routes/sessions.js';
import errorsRoutes from './routes/errors.js';
import settingsRoutes from './routes/settings.js';

export function createExpressApp(): Express {
  const app = express();

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'VIVAI AI Interview Preparation Engine',
      timestamp: new Date().toISOString(),
      agentFramework: 'LangGraph Multi-Agent Orchestrator',
      geminiModel: 'gemini-2.5-flash',
    });
  });

  // API Routes
  app.use('/api', authRoutes);
  app.use('/api/resume', resumeRoutes);
  app.use('/api/interview', interviewRoutes);
  app.use('/api/feedback', evaluationRoutes);
  app.use('/api', analyticsRoutes);
  app.use('/api/sessions', sessionsRoutes);
  app.use('/api/errors', errorsRoutes);
  app.use('/api/settings', settingsRoutes);

  return app;
}
