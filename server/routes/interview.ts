import { Router, Request, Response } from 'express';
import { dbStore } from '../services/dbStore.js';
import { InterviewLangGraphEngine } from '../langgraph/workflow.js';
import { InterviewSetupOptions } from '../../src/types/index.js';

const router = Router();
const activeEngines: Map<string, InterviewLangGraphEngine> = new Map();

// POST /api/interview/start
router.post('/start', async (req: Request, res: Response) => {
  try {
    const { userId = 'usr_demo123', setup } = req.body as { userId: string; setup: InterviewSetupOptions };

    if (!setup || !setup.jobRole) {
      return res.status(400).json({ error: 'Interview setup options with jobRole are required.' });
    }

    const sessionId = `sess_${Date.now()}`;
    const engine = new InterviewLangGraphEngine(sessionId, userId);
    activeEngines.set(sessionId, engine);

    // Get candidate's resume if available
    const resume = await dbStore.getResumeByUserId(userId);
    if (resume) {
      engine.getState().resume = resume;
    }

    const state = await engine.executePlannerNode(setup);

    return res.json({
      sessionId,
      state,
      plan: state.plan,
      firstQuestion: state.questions[0],
    });
  } catch (error: any) {
    console.error('Interview start error:', error);
    return res.status(500).json({ error: error.message || 'Failed to start interview session' });
  }
});

// POST /api/interview/answer
router.post('/answer', async (req: Request, res: Response) => {
  try {
    const { sessionId, userResponse, durationSeconds = 30, inputMode = 'typed', speechAnalysis } = req.body;

    if (!sessionId || !userResponse) {
      return res.status(400).json({ error: 'sessionId and userResponse are required.' });
    }

    let engine = activeEngines.get(sessionId);
    if (!engine) {
      // Re-instantiate if needed
      engine = new InterviewLangGraphEngine(sessionId, 'usr_demo123');
      activeEngines.set(sessionId, engine);
    }

    const result = await engine.executeAnswerAndEvaluationNode(userResponse, durationSeconds, inputMode);

    // Store speech analysis if provided
    if (speechAnalysis && result.answer) {
      result.answer.speechAnalysis = speechAnalysis;
    }

    // ✅ KEY FIX: Save report to database when interview is finished
    if (result.isFinished && engine.getState().report) {
      const report = engine.getState().report;
      await dbStore.saveReport(report);
      console.log(`✅ Interview completed and saved: ${sessionId}`);
    }

    return res.json({
      evaluatedQuestion: result.question,
      answer: result.answer,
      evaluation: result.answer.evaluation,
      nextQuestion: result.nextQuestion,
      isFinished: result.isFinished,
      report: engine.getState().report,
    });
  } catch (error: any) {
    console.error('Interview answer processing error:', error);
    return res.status(500).json({ error: error.message || 'Failed to evaluate answer' });
  }
});

// GET /api/interview/history
router.get('/history', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || 'usr_demo123';
    const history = await dbStore.getInterviewHistory(userId);
    return res.json({ history });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch interview history' });
  }
});

// GET /api/interview/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const sessionId = req.params.id;
    const report = await dbStore.getReportBySessionId(sessionId);
    if (report) {
      return res.json({ report });
    }

    const engine = activeEngines.get(sessionId);
    if (engine) {
      return res.json({ state: engine.getState() });
    }

    return res.status(404).json({ error: 'Interview session not found' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch session' });
  }
});

export default router;
