import {
  User,
  UserSettings,
  ExtractedResume,
  InterviewSession,
  InterviewQuestion,
  InterviewAnswer,
  InterviewReport,
  DashboardStats,
  InterviewSetupOptions,
} from '../../src/types/index.js';

// In-Memory Database Store mimicking Prisma Models & Repositories
class DatabaseStore {
  private users: Map<string, User> = new Map();
  private settings: Map<string, UserSettings> = new Map();
  private resumes: Map<string, ExtractedResume> = new Map();
  private sessions: Map<string, LangGraphSessionData> = new Map();
  private reports: Map<string, InterviewReport> = new Map();

  constructor() {
    this.seedDefaultUser();
  }

  private seedDefaultUser() {
    const defaultUser: User = {
      id: 'usr_demo123',
      email: 'alex.dev@vivai.ai',
      name: 'Alex Mercer',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'Senior Full Stack Engineer',
      targetRole: 'AI Engineer',
      createdAt: new Date().toISOString(),
    };

    this.users.set(defaultUser.id, defaultUser);

    this.settings.set(defaultUser.id, {
      userId: defaultUser.id,
      darkMode: true,
      voiceEnabled: true,
      voiceSpeed: 1.0,
      autoAdvanceQuestions: false,
    });

    // Seed initial demo interview history
    const seedSessionId = 'sess_demo_1';
    const seedReport: InterviewReport = {
      sessionId: seedSessionId,
      userId: defaultUser.id,
      jobRole: 'AI Engineer',
      experienceLevel: '2 Years',
      interviewType: 'Technical',
      overallScore: 86,
      completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      totalDurationSeconds: 1240,
      questionsAnswered: 5,
      metricsRadar: {
        technicalAccuracy: 88,
        communication: 82,
        confidence: 85,
        completeness: 84,
        problemSolving: 90,
        bestPractices: 86,
      },
      strengths: [
        'Deep understanding of Transformer Attention mechanisms',
        'Clear explanation of RAG pipeline optimization',
        'Strong knowledge of Vector Embeddings and HNSW indexes',
      ],
      weaknesses: [
        'Could deepen discussion on GPU memory fragmentation & quantized inference',
        'Explicit mention of streaming token backpressure',
      ],
      topicBreakdown: [
        { topic: 'LLMs & Attention Mechanisms', score: 92, status: 'Mastered' },
        { topic: 'RAG Architecture & Vector DBs', score: 88, status: 'Mastered' },
        { topic: 'System Scalability & Latency', score: 78, status: 'Proficient' },
      ],
      questions: [],
    };

    this.reports.set(seedSessionId, seedReport);
  }

  // --- USER REPOSITORY ---
  public async getUserById(userId: string): Promise<User | null> {
    return this.users.get(userId) || this.users.get('usr_demo123') || null;
  }

  public async createOrUpdateUser(user: Partial<User> & { email: string }): Promise<User> {
    const existing = Array.from(this.users.values()).find(u => u.email === user.email);
    if (existing) {
      const updated = { ...existing, ...user };
      this.users.set(existing.id, updated);
      return updated;
    }
    const newUser: User = {
      id: user.id || `usr_${Date.now()}`,
      email: user.email,
      name: user.name || user.email.split('@')[0],
      avatarUrl: user.avatarUrl,
      targetRole: user.targetRole || 'Software Engineer',
      createdAt: new Date().toISOString(),
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  // --- SETTINGS REPOSITORY ---
  public async getUserSettings(userId: string): Promise<UserSettings> {
    if (!this.settings.has(userId)) {
      this.settings.set(userId, {
        userId,
        darkMode: true,
        voiceEnabled: true,
        voiceSpeed: 1.0,
        autoAdvanceQuestions: false,
      });
    }
    return this.settings.get(userId)!;
  }

  public async updateUserSettings(userId: string, update: Partial<UserSettings>): Promise<UserSettings> {
    const current = await this.getUserSettings(userId);
    const updated = { ...current, ...update };
    this.settings.set(userId, updated);
    return updated;
  }

  // --- RESUME REPOSITORY ---
  public async saveResume(resume: ExtractedResume): Promise<ExtractedResume> {
    this.resumes.set(resume.userId, resume);
    return resume;
  }

  public async getResumeByUserId(userId: string): Promise<ExtractedResume | null> {
    return this.resumes.get(userId) || null;
  }

  // --- INTERVIEW SESSION REPOSITORY ---
  public async saveReport(report: InterviewReport): Promise<InterviewReport> {
    // Save ALL reports dynamically, not just demo seed
    if (!report || !report.sessionId) {
      throw new Error('Report must have a sessionId');
    }
    this.reports.set(report.sessionId, report);
    console.log(`[DB] Saved report for session ${report.sessionId}, total reports: ${this.reports.size}`);
    return report;
  }

  public async getReportBySessionId(sessionId: string): Promise<InterviewReport | null> {
    const report = this.reports.get(sessionId);
    console.log(`[DB] Fetching report ${sessionId}: ${report ? 'FOUND' : 'NOT FOUND'}`);
    return report || null;
  }

  public async getInterviewHistory(userId: string): Promise<InterviewReport[]> {
    // Return ALL reports for the user, not just demo
    const userReports = Array.from(this.reports.values())
      .filter(r => r.userId === userId)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    
    console.log(`[DB] Fetching history for user ${userId}: found ${userReports.length} reports`);
    return userReports;
  }

  // --- DASHBOARD ANALYTICS REPOSITORY ---
  public async getDashboardStats(userId: string): Promise<DashboardStats> {
    const history = await this.getInterviewHistory(userId);
    const resume = await this.getResumeByUserId(userId);

    const totalInterviews = history.length;
    const completedInterviews = history.length;
    const avgScore = totalInterviews > 0
      ? Math.round(history.reduce((sum, h) => sum + h.overallScore, 0) / totalInterviews)
      : 0;

    const practiceSeconds = history.reduce((sum, h) => sum + (h.totalDurationSeconds || 600), 0);

    const weakMap = new Map<string, number>();
    const strongMap = new Map<string, number>();

    history.forEach(h => {
      h.weaknesses.forEach(w => weakMap.set(w, (weakMap.get(w) || 0) + 1));
      h.strengths.forEach(s => strongMap.set(s, (strongMap.get(s) || 0) + 1));
    });

    const weakTopics = Array.from(weakMap.entries())
      .map(([topic, frequency]) => ({ topic, frequency }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 5);

    // Only add demo topics if no real data
    if (weakTopics.length === 0) {
      weakTopics.push(
        { topic: 'System Design & Distributed Lock Caching', frequency: 0 },
        { topic: 'Performance Profiling & Memory Leak Audit', frequency: 0 },
        { topic: 'Edge Case Error Handling in Async Pipelines', frequency: 0 }
      );
    }

    const strongTopics = Array.from(strongMap.entries())
      .map(([topic, frequency]) => ({ topic, score: 85 + Math.min(frequency * 2, 15) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    // Only add demo topics if no real data
    if (strongTopics.length === 0) {
      strongTopics.push(
        { topic: 'React Architecture & State Management', score: 0 },
        { topic: 'TypeScript Interfaces & Clean Code', score: 0 },
        { topic: 'RESTful API & Server-side Proxying', score: 0 }
      );
    }

    const scoreTrend = history
      .map(h => ({
        date: new Date(h.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: h.overallScore,
        role: h.jobRole,
      }))
      .reverse();

    const recentInterviews = history.map(h => ({
      id: h.sessionId,
      jobRole: h.jobRole,
      date: new Date(h.completedAt).toLocaleDateString(),
      score: h.overallScore,
      type: h.interviewType,
      questionsCount: h.questionsAnswered || 5,
    }));

    console.log(`[DB] Dashboard stats for ${userId}: ${totalInterviews} interviews, avg: ${avgScore}, recent: ${recentInterviews.length}`);

    return {
      totalInterviews: totalInterviews || 0,
      averageScore: avgScore || 0,
      completedInterviews: completedInterviews || 0,
      totalPracticeTimeMinutes: Math.round(practiceSeconds / 60) || 0,
      weakTopics,
      strongTopics,
      recentInterviews,
      resumeUploaded: Boolean(resume),
      resumeFileName: resume?.fileName,
      scoreTrend: scoreTrend.length > 0 ? scoreTrend : [
        { date: 'No data', score: 0, role: 'N/A' }
      ],
    };
  }
}

export interface LangGraphSessionData {
  sessionId: string;
  userId: string;
  setup: InterviewSetupOptions;
  plan: any;
  questions: any[];
  answers: Record<string, any>;
  currentQuestionIndex: number;
  isComplete: boolean;
}

export const dbStore = new DatabaseStore();
