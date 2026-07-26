export type ExperienceLevel = 'Fresher' | '1 Year' | '2 Years' | '5+ Years';

export type InterviewDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Adaptive';

export type InterviewType = 'Technical' | 'HR' | 'Behavioral' | 'Coding' | 'Mixed';

export type InterviewStatus = 'setup' | 'in_progress' | 'completed' | 'abandoned';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role?: string;
  targetRole?: string;
  createdAt: string;
}

export interface UserSettings {
  userId: string;
  darkMode: boolean;
  voiceEnabled: boolean;
  voiceSpeed: number;
  autoAdvanceQuestions: boolean;
  apiKeySet?: boolean;
}

export interface ResumeSkill {
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'AI/ML' | 'Core CS' | 'Soft Skill' | 'Other';
  proficiency?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface ExtractedResume {
  id: string;
  userId: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  summary: string;
  candidateName?: string;
  contactEmail?: string;
  experienceYears: number;
  skills: ResumeSkill[];
  technologies: string[];
  education: Array<{
    degree: string;
    institution: string;
    year?: string;
  }>;
  certifications: string[];
  projects: Array<{
    title: string;
    description: string;
    techStack: string[];
  }>;
  weakAreas: string[];
  strongAreas: string[];
  parsedTextPreview: string;
}

export interface InterviewSetupOptions {
  jobRole: string;
  experienceLevel: ExperienceLevel;
  difficulty: InterviewDifficulty;
  interviewType: InterviewType;
  durationMinutes: number; // 10, 20, 30
  customFocusTopics?: string[];
}

export interface InterviewPlanTopic {
  topic: string;
  weight: number; // percentage
  targetQuestions: number;
  difficultyDistribution: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export interface InterviewPlan {
  sessionId: string;
  strategySummary: string;
  totalQuestions: number;
  timePerQuestionSeconds: number;
  topics: InterviewPlanTopic[];
  focusAreas: string[];
  progressionCurve: string;
}

export interface InterviewQuestion {
  id: string;
  sessionId: string;
  questionNumber: number;
  topic: string;
  questionText: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  expectedKeyPoints: string[];
  codeSnippet?: string;
  isFollowUp?: boolean;
  parentQuestionId?: string;
}

export interface EvaluationResult {
  score: number; // 0-100
  technicalAccuracy: number; // 0-100
  communication: number; // 0-100
  confidence: number; // 0-100
  completeness: number; // 0-100
  problemSolving: number; // 0-100
  bestPractices: number; // 0-100
  reasoning: string;
  feedback: string;
  strengthsObserved: string[];
  missingKeyPoints: string[];
  sampleIdealAnswer: string;
}

export interface InterviewAnswer {
  questionId: string;
  userResponse: string;
  durationSeconds: number;
  submittedAt: string;
  inputMode: 'typed' | 'voice' | 'hybrid';
  evaluation?: EvaluationResult;
  speechAnalysis?: {
    metrics: any; // SpeechAnalysisMetrics
    comments: any; // SpeechAnalysisComments
  };
}

export interface InterviewSession {
  id: string;
  userId: string;
  jobRole: string;
  experienceLevel: ExperienceLevel;
  difficulty: InterviewDifficulty;
  interviewType: InterviewType;
  durationMinutes: number;
  status: InterviewStatus;
  totalScore?: number;
  createdAt: string;
}

export interface LearningResource {
  title: string;
  type: 'Course' | 'Book' | 'Project' | 'Documentation' | 'Article';
  url?: string;
  description: string;
}

export interface CareerRoadmap {
  summary: string;
  weakTopicsTargeted: string[];
  recommendedProjects: Array<{
    title: string;
    description: string;
    techStack: string[];
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  }>;
  learningResources: LearningResource[];
  suggestedBooks: string[];
  nextInterviewRecommendation: {
    recommendedRole: string;
    targetDifficulty: InterviewDifficulty;
    focusAreas: string[];
  };
}

export interface InterviewReport {
  sessionId: string;
  userId: string;
  jobRole: string;
  experienceLevel: ExperienceLevel;
  interviewType: InterviewType;
  overallScore: number;
  completedAt: string;
  totalDurationSeconds: number;
  questionsAnswered: number;
  metricsRadar: {
    technicalAccuracy: number;
    communication: number;
    confidence: number;
    completeness: number;
    problemSolving: number;
    bestPractices: number;
  };
  strengths: string[];
  weaknesses: string[];
  topicBreakdown: Array<{
    topic: string;
    score: number;
    status: 'Mastered' | 'Proficient' | 'Needs Improvement';
  }>;
  questions: Array<{
    question: InterviewQuestion;
    answer?: InterviewAnswer;
  }>;
  careerCoachRoadmap?: CareerRoadmap;
}

export interface DashboardStats {
  totalInterviews: number;
  averageScore: number;
  completedInterviews: number;
  totalPracticeTimeMinutes: number;
  weakTopics: Array<{ topic: string; frequency: number }>;
  strongTopics: Array<{ topic: string; score: number }>;
  recentInterviews: Array<{
    id: string;
    jobRole: string;
    date: string;
    score: number;
    type: InterviewType;
    questionsCount: number;
  }>;
  resumeUploaded: boolean;
  resumeFileName?: string;
  scoreTrend: Array<{ date: string; score: number; role: string }>;
}

export interface LangGraphState {
  sessionId: string;
  userId: string;
  step: 'resume_analysis' | 'planning' | 'question_generation' | 'conduct_interview' | 'evaluation' | 'career_coach' | 'report_generation' | 'completed';
  resume?: ExtractedResume;
  setup?: InterviewSetupOptions;
  plan?: InterviewPlan;
  questions: InterviewQuestion[];
  answers: Record<string, InterviewAnswer>;
  currentQuestionIndex: number;
  isComplete: boolean;
  score: number;
  report?: InterviewReport;
}
