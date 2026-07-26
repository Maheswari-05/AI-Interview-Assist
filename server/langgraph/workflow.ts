import { LangGraphState, InterviewQuestion, InterviewAnswer, InterviewReport } from '../../src/types/index.js';
import { runResumeAnalyzerAgent } from '../agents/resumeAgent.js';
import { runPlannerAgent } from '../agents/plannerAgent.js';
import { runQuestionGeneratorAgent } from '../agents/questionAgent.js';
import { runEvaluationAgent } from '../agents/evaluationAgent.js';
import { runCareerCoachAgent } from '../agents/coachAgent.js';
import { runReportGeneratorAgent } from '../agents/reportAgent.js';

export class InterviewLangGraphEngine {
  private state: LangGraphState;

  constructor(sessionId: string, userId: string) {
    this.state = {
      sessionId,
      userId,
      step: 'planning',
      questions: [],
      answers: {},
      currentQuestionIndex: 0,
      isComplete: false,
      score: 0,
    };
  }

  public getState(): LangGraphState {
    return this.state;
  }

  public async executeResumeNode(resumeText: string, fileName: string): Promise<LangGraphState> {
    this.state.step = 'resume_analysis';
    const resume = await runResumeAnalyzerAgent(resumeText, fileName, this.state.userId);
    this.state.resume = resume;
    return this.state;
  }

  public async executePlannerNode(setup: LangGraphState['setup']): Promise<LangGraphState> {
    this.state.step = 'planning';
    this.state.setup = setup;
    if (!setup) throw new Error('Setup options required for Planner Node');

    const plan = await runPlannerAgent(this.state.resume || null, setup, this.state.sessionId);
    this.state.plan = plan;

    // Immediately generate Question #1
    const firstQuestion = await runQuestionGeneratorAgent(
      setup,
      plan,
      this.state.resume || null,
      [],
      {},
      0,
      this.state.sessionId
    );

    this.state.questions = [firstQuestion];
    this.state.currentQuestionIndex = 0;
    this.state.step = 'conduct_interview';
    return this.state;
  }

  public async executeAnswerAndEvaluationNode(
    userResponse: string,
    durationSeconds: number,
    inputMode: 'typed' | 'voice' | 'hybrid'
  ): Promise<{ question: InterviewQuestion; answer: InterviewAnswer; nextQuestion: InterviewQuestion | null; isFinished: boolean }> {
    this.state.step = 'evaluation';

    const currentQuestion = this.state.questions[this.state.currentQuestionIndex];
    if (!currentQuestion) throw new Error('No active question to evaluate');

    const evaluation = await runEvaluationAgent(
      currentQuestion,
      userResponse,
      durationSeconds,
      this.state.setup?.jobRole || 'Software Engineer'
    );

    const answerRecord: InterviewAnswer = {
      questionId: currentQuestion.id,
      userResponse,
      durationSeconds,
      submittedAt: new Date().toISOString(),
      inputMode,
      evaluation,
    };

    this.state.answers[currentQuestion.id] = answerRecord;

    // Check if interview is finished
    const targetCount = this.state.plan?.totalQuestions || 5;
    const isFinished = this.state.currentQuestionIndex + 1 >= targetCount;

    let nextQuestion: InterviewQuestion | null = null;

    if (!isFinished && this.state.setup && this.state.plan) {
      this.state.step = 'question_generation';
      this.state.currentQuestionIndex += 1;

      nextQuestion = await runQuestionGeneratorAgent(
        this.state.setup,
        this.state.plan,
        this.state.resume || null,
        this.state.questions,
        this.state.answers,
        this.state.currentQuestionIndex,
        this.state.sessionId
      );

      this.state.questions.push(nextQuestion);
      this.state.step = 'conduct_interview';
    } else if (isFinished) {
      this.state.isComplete = true;
      await this.executeReportAndCoachNodes();
    }

    return {
      question: currentQuestion,
      answer: answerRecord,
      nextQuestion,
      isFinished,
    };
  }

  public async executeReportAndCoachNodes(): Promise<InterviewReport> {
    this.state.step = 'report_generation';

    const partialReport = await runReportGeneratorAgent(
      {
        jobRole: this.state.setup?.jobRole || 'Software Engineer',
        interviewType: this.state.setup?.interviewType || 'Technical',
      },
      this.state.questions,
      this.state.answers
    );

    const report: InterviewReport = {
      sessionId: this.state.sessionId,
      userId: this.state.userId,
      jobRole: this.state.setup?.jobRole || 'Software Engineer',
      experienceLevel: this.state.setup?.experienceLevel || '1 Year',
      interviewType: this.state.setup?.interviewType || 'Technical',
      overallScore: partialReport.overallScore || 80,
      completedAt: new Date().toISOString(),
      totalDurationSeconds: Object.values(this.state.answers).reduce((acc, a) => acc + a.durationSeconds, 0),
      questionsAnswered: Object.keys(this.state.answers).length,
      metricsRadar: partialReport.metricsRadar || {
        technicalAccuracy: 82,
        communication: 80,
        confidence: 78,
        completeness: 75,
        problemSolving: 80,
        bestPractices: 76,
      },
      strengths: partialReport.strengths || ['Clear communication', 'Good problem analysis'],
      weaknesses: partialReport.weaknesses || ['Deeper trade-off analysis'],
      topicBreakdown: partialReport.topicBreakdown || [],
      questions: this.state.questions.map(q => ({
        question: q,
        answer: this.state.answers[q.id],
      })),
    };

    this.state.step = 'career_coach';
    const roadmap = await runCareerCoachAgent(report, this.state.resume || null);
    report.careerCoachRoadmap = roadmap;

    this.state.report = report;
    this.state.score = report.overallScore;
    this.state.step = 'completed';

    return report;
  }
}
