import { Router, Request, Response } from 'express';
import { dbStore } from '../services/dbStore.js';

const router = Router();

// Signup
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { email, name, password, targetRole } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    const user = await dbStore.createOrUpdateUser({
      email,
      name: name || email.split('@')[0],
      targetRole: targetRole || 'Software Engineer',
    });
    const token = `token_jwt_${user.id}_${Date.now()}`;
    return res.json({ user, token, message: 'Account created successfully' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to signup' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await dbStore.createOrUpdateUser({ email: email || 'alex.dev@vivai.ai', name: 'Alex Mercer' });
    const token = `token_jwt_${user.id}_${Date.now()}`;
    return res.json({ user, token, message: 'Logged in successfully' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to login' });
  }
});

// Profile
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || 'usr_demo123';
    const user = await dbStore.getUserById(userId);
    const settings = await dbStore.getUserSettings(userId);
    return res.json({ user, settings });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch profile' });
  }
});

// Settings Update
router.put('/settings', async (req: Request, res: Response) => {
  try {
    const { userId = 'usr_demo123', darkMode, voiceEnabled, voiceSpeed, autoAdvanceQuestions } = req.body;
    const updated = await dbStore.updateUserSettings(userId, {
      darkMode,
      voiceEnabled,
      voiceSpeed,
      autoAdvanceQuestions,
    });
    return res.json({ settings: updated, message: 'Settings updated' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to update settings' });
  }
});

export default router;
