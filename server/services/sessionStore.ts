import { prisma } from './prismaClient.js';
import { InterviewSession, InterviewAnswer, InterviewReport } from '../../src/types/index.js';

/**
 * Session Store Service
 * Handles all persistence for interview sessions, answers, and reports
 */

export class SessionStore {
  /**
   * Create a new interview session
   */
  static async createSession(userId: string, setup: any): Promise<string> {
    try {
      const session = await prisma.interviewSession.create({
        data: {
          userId,
          jobRole: setup.jobRole,
          experienceLevel: setup.experienceLevel,
          difficulty: setup.difficulty,
          interviewType: setup.interviewType,
          durationMinutes: setup.durationMinutes,
          status: 'in_progress',
          startedAt: new Date(),
        },
      });
      return session.id;
    } catch (error) {
      console.error('Failed to create session:', error);
      throw new Error('Failed to create interview session');
    }
  }

  /**
   * Save an answer to a question
   */
  static async saveAnswer(
    sessionId: string,
    questionId: string,
    userResponse: string,
    score: number,
    durationSeconds: number
  ): Promise<void> {
    try {
      await prisma.answer.create({
        data: {
          sessionId,
          questionId,
          userResponse,
          score,
          durationSeconds,
          submittedAt: new Date(),
        },
      });
    } catch (error) {
      console.error('Failed to save answer:', error);
      throw new Error('Failed to save answer');
    }
  }

  /**
   * Save interview report
   */
  static async saveReport(sessionId: string, report: Partial<InterviewReport>): Promise<void> {
    try {
      await prisma.interviewSession.update({
        where: { id: sessionId },
        data: {
          status: 'completed',
          completedAt: new Date(),
          overallScore: report.overallScore,
          reportData: JSON.stringify(report),
        },
      });
    } catch (error) {
      console.error('Failed to save report:', error);
      throw new Error('Failed to save report');
    }
  }

  /**
   * Get user's interview history
   */
  static async getUserSessions(userId: string, limit: number = 20): Promise<any[]> {
    try {
      return await prisma.interviewSession.findMany({
        where: { userId },
        orderBy: { startedAt: 'desc' },
        take: limit,
      });
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
      return [];
    }
  }

  /**
   * Get a specific session with all answers
   */
  static async getSession(sessionId: string): Promise<any> {
    try {
      return await prisma.interviewSession.findUnique({
        where: { id: sessionId },
        include: {
          answers: true,
        },
      });
    } catch (error) {
      console.error('Failed to fetch session:', error);
      return null;
    }
  }

  /**
   * Get user's interview stats for streak tracking
   */
  static async getUserStats(userId: string): Promise<{
    totalSessions: number;
    averageScore: number;
    currentStreak: number;
    bestScore: number;
    lastSessionDate: Date | null;
  }> {
    try {
      const sessions = await prisma.interviewSession.findMany({
        where: { userId, status: 'completed' },
        orderBy: { completedAt: 'desc' },
      });

      if (sessions.length === 0) {
        return {
          totalSessions: 0,
          averageScore: 0,
          currentStreak: 0,
          bestScore: 0,
          lastSessionDate: null,
        };
      }

      const scores = sessions
        .map((s) => s.overallScore || 0)
        .filter((s) => s > 0);

      const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b) / scores.length) : 0;
      const bestScore = Math.max(...scores, 0);

      // Calculate current streak (consecutive days with sessions)
      let currentStreak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = 0; i < sessions.length; i++) {
        const sessionDate = new Date(sessions[i].completedAt || sessions[i].startedAt);
        sessionDate.setHours(0, 0, 0, 0);

        const daysAgo = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysAgo === currentStreak) {
          currentStreak++;
        } else {
          break;
        }
      }

      return {
        totalSessions: sessions.length,
        averageScore,
        currentStreak,
        bestScore,
        lastSessionDate: sessions[0]?.completedAt || sessions[0]?.startedAt || null,
      };
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
      return {
        totalSessions: 0,
        averageScore: 0,
        currentStreak: 0,
        bestScore: 0,
        lastSessionDate: null,
      };
    }
  }

  /**
   * Save practice streak (called on session completion)
   */
  static async updateStreak(userId: string): Promise<number> {
    try {
      const stats = await this.getUserStats(userId);
      return stats.currentStreak;
    } catch (error) {
      console.error('Failed to update streak:', error);
      return 0;
    }
  }
}

export default SessionStore;
