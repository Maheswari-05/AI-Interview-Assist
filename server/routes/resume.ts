import { Router, Request, Response } from 'express';
import { dbStore } from '../services/dbStore.js';
import { runResumeAnalyzerAgent } from '../agents/resumeAgent.js';

const router = Router();

// Upload / Process Resume Text / File
router.post('/upload', async (req: Request, res: Response) => {
  try {
    const { resumeText, fileName = 'resume.pdf', userId = 'usr_demo123' } = req.body;
    
    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length === 0) {
      return res.status(400).json({ error: 'Resume text or PDF content is required.' });
    }

    const extracted = await runResumeAnalyzerAgent(resumeText, fileName, userId);
    await dbStore.saveResume(extracted);

    return res.json({
      success: true,
      resume: extracted,
      message: 'Resume analyzed and structured profile saved.',
    });
  } catch (error: any) {
    console.error('Resume upload error:', error);
    return res.status(500).json({ error: error.message || 'Failed to process resume' });
  }
});

// Get User Resume
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || 'usr_demo123';
    const resume = await dbStore.getResumeByUserId(userId);
    return res.json({ resume });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch resume' });
  }
});

export default router;
