import express, { Request, Response } from 'express';
import SettingsStore from '../services/settingsStore.js';

const router = express.Router();

/**
 * GET /api/settings/:userId
 * Fetch user settings
 */
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const settings = await SettingsStore.getUserSettings(userId);

    res.json({
      success: true,
      settings: settings || {
        userId,
        darkMode: true,
        voiceEnabled: true,
        voiceSpeed: 1.0,
        autoAdvanceQuestions: false,
      },
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

/**
 * PUT /api/settings/:userId
 * Update user settings
 */
router.put('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const updates = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const settings = await SettingsStore.updateUserSettings(userId, updates);

    res.json({
      success: true,
      settings,
      message: 'Settings updated successfully',
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

/**
 * POST /api/settings/:userId/reset
 * Reset user settings to defaults
 */
router.post('/:userId/reset', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const settings = await SettingsStore.resetSettings(userId);

    res.json({
      success: true,
      settings,
      message: 'Settings reset to defaults',
    });
  } catch (error) {
    console.error('Error resetting settings:', error);
    res.status(500).json({ error: 'Failed to reset settings' });
  }
});

/**
 * GET /api/settings/:userId/preferences
 * Get extended user preferences
 */
router.get('/:userId/preferences', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const preferences = await SettingsStore.getUserPreferences(userId);

    res.json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error('Error fetching preferences:', error);
    res.status(500).json({ error: 'Failed to fetch preferences' });
  }
});

export default router;
