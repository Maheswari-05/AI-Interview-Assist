import { Router, Request, Response } from 'express';
import { dbStore } from '../services/dbStore.js';

const router = Router();

// GET /api/feedback/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const sessionId = req.params.id;
    const report = await dbStore.getReportBySessionId(sessionId);

    if (!report) {
      return res.status(404).json({ error: 'Feedback report not found' });
    }

    return res.json({
      sessionId: report.sessionId,
      overallScore: report.overallScore,
      metricsRadar: report.metricsRadar,
      strengths: report.strengths,
      weaknesses: report.weaknesses,
      topicBreakdown: report.topicBreakdown,
      questions: report.questions,
      careerCoachRoadmap: report.careerCoachRoadmap,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch feedback' });
  }
});

export default router;
