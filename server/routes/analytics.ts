import { Router, Request, Response } from 'express';
import { dbStore } from '../services/dbStore.js';

const router = Router();

// GET /api/dashboard
router.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || 'usr_demo123';
    const stats = await dbStore.getDashboardStats(userId);
    return res.json({ stats });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch dashboard stats' });
  }
});

// GET /api/progress
router.get('/progress', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || 'usr_demo123';
    const stats = await dbStore.getDashboardStats(userId);
    const history = await dbStore.getInterviewHistory(userId);

    return res.json({
      progress: {
        totalInterviews: stats.totalInterviews,
        averageScore: stats.averageScore,
        practiceTimeMinutes: stats.totalPracticeTimeMinutes,
        scoreTrend: stats.scoreTrend,
        weakTopics: stats.weakTopics,
        strongTopics: stats.strongTopics,
        history,
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch progress data' });
  }
});

export default router;
