import express from 'express';
import SessionStore from '../services/sessionStore.js';
import { dbStore } from '../services/dbStore.js';

const router = express.Router();

/**
 * GET /api/sessions/:userId
 * Get user's interview history with full report data
 */
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 20 } = req.query;
    
    // ✅ KEY FIX: Get reports from dbStore which has the actual saved interviews
    const reports = await dbStore.getInterviewHistory(userId);
    const sessions = reports.slice(0, parseInt(limit as string)).map(r => ({
      id: r.sessionId,
      jobRole: r.jobRole,
      difficulty: 'Hard', // TODO: Store in report
      interviewType: r.interviewType,
      overallScore: r.overallScore,
      startedAt: new Date(r.completedAt).toISOString(), // TODO: Add startedAt to report
      completedAt: r.completedAt,
      status: 'completed',
      totalDurationSeconds: r.totalDurationSeconds,
    }));

    console.log(`[Sessions] Fetching history for ${userId}: found ${sessions.length} interviews`);
    res.json({ sessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

/**
 * GET /api/sessions/detail/:sessionId
 * Get a specific session with all answers and report
 */
router.get('/detail/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // ✅ KEY FIX: Get full report from dbStore
    const report = await dbStore.getReportBySessionId(sessionId);
    
    if (!report) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    res.json({ session: report });
  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

/**
 * GET /api/sessions/stats/:userId
 * Get user's interview stats and streak
 */
router.get('/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = await dbStore.getDashboardStats(userId);
    
    res.json({ stats });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
