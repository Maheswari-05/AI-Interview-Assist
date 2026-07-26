import express from 'express';

const router = express.Router();

/**
 * POST /api/errors/log
 * Log frontend errors for debugging and monitoring
 */
router.post('/log', async (req, res) => {
  try {
    const { error, stack, componentStack, timestamp, url, userAgent } = req.body;

    console.error('Frontend Error Log:', {
      error,
      stack,
      componentStack,
      timestamp,
      url,
      userAgent,
    });

    // In production, you could send this to a monitoring service like Sentry, LogRocket, etc.
    // Example: await sentryClient.captureException(new Error(error));

    res.json({ success: true, logged: true });
  } catch (error) {
    console.error('Failed to log error:', error);
    res.status(500).json({ error: 'Failed to log error' });
  }
});

export default router;
