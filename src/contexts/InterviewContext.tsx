import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  InterviewSetupOptions,
  InterviewPlan,
  InterviewQuestion,
  InterviewAnswer,
  InterviewReport,
  ExtractedResume,
} from '../types/index.js';
import { useAuth } from './AuthContext.js';
import { useSpeech } from '../hooks/useSpeech.js';
import { api } from '../utils/apiClient.js';
import { analyzeSpeech, generateAnalysisComments } from '../utils/speechAnalyzer.js';

interface InterviewContextType {
  sessionId: string | null;
  setupOptions: InterviewSetupOptions | null;
  plan: InterviewPlan | null;
  currentQuestion: InterviewQuestion | null;
  questions: InterviewQuestion[];
  answers: Record<string, InterviewAnswer>;
  questionIndex: number;
  totalQuestions: number;
  timeRemainingSeconds: number;
  isAiThinking: boolean;
  activeAgentName: string;
  isInterviewActive: boolean;
  isInterviewFinished: boolean;
  latestReport: InterviewReport | null;
  uploadedResume: ExtractedResume | null;

  // Speech API
  speech: ReturnType<typeof useSpeech>;

  // Actions
  uploadResumeText: (text: string, fileName: string) => Promise<ExtractedResume>;
  startInterview: (options: InterviewSetupOptions) => Promise<void>;
  submitAnswer: (userResponse: string, inputMode?: 'typed' | 'voice' | 'hybrid') => Promise<void>;
  finishInterviewEarly: () => Promise<void>;
  resetSession: () => void;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export const InterviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, settings } = useAuth();
  const speech = useSpeech(settings.voiceSpeed);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [setupOptions, setSetupOptions] = useState<InterviewSetupOptions | null>(null);
  const [plan, setPlan] = useState<InterviewPlan | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [answers, setAnswers] = useState<Record<string, InterviewAnswer>>({});
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number>(180);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [activeAgentName, setActiveAgentName] = useState<string>('System Idle');
  const [isInterviewActive, setIsInterviewActive] = useState<boolean>(false);
  const [isInterviewFinished, setIsInterviewFinished] = useState<boolean>(false);
  const [latestReport, setLatestReport] = useState<InterviewReport | null>(null);
  const [uploadedResume, setUploadedResume] = useState<ExtractedResume | null>(null);

  const timerRef = useRef<any>(null);

  // Resume Fetching on load
  useEffect(() => {
    if (user?.id) {
      api.get(`/api/resume?userId=${user.id}`)
        .then((data) => {
          if (data.resume) setUploadedResume(data.resume);
        })
        .catch((error) => console.warn('Failed to load resume:', error));
    }
  }, [user?.id]);

  // Question timer effect
  useEffect(() => {
    if (isInterviewActive && !isAiThinking && timeRemainingSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemainingSeconds((prev) => Math.max(0, prev - 1));
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isInterviewActive, isAiThinking, timeRemainingSeconds]);

  // Automatically read new question aloud if voice enabled
  useEffect(() => {
    if (currentQuestion && settings.voiceEnabled && isInterviewActive && !isAiThinking) {
      speech.speakText(`Question ${currentQuestion.questionNumber}. ${currentQuestion.questionText}`);
    }
  }, [currentQuestion?.id, isInterviewActive]);

  const uploadResumeText = async (text: string, fileName: string): Promise<ExtractedResume> => {
    setIsAiThinking(true);
    setActiveAgentName('Resume Analyzer Agent');
    try {
      const data = await api.post('/api/resume/upload', {
        resumeText: text,
        fileName,
        userId: user?.id || 'usr_demo123',
      });
      if (data.resume) {
        setUploadedResume(data.resume);
        return data.resume;
      }
      throw new Error(data.error || 'Failed to analyze resume');
    } finally {
      setIsAiThinking(false);
      setActiveAgentName('System Idle');
    }
  };

  const startInterview = async (options: InterviewSetupOptions) => {
    setIsAiThinking(true);
    setActiveAgentName('Interview Planner Agent');
    setSetupOptions(options);

    try {
      const data = await api.post('/api/interview/start', {
        userId: user?.id || 'usr_demo123',
        setup: options,
      });

      if (data.sessionId && data.firstQuestion) {
        setSessionId(data.sessionId);
        setPlan(data.plan);
        setQuestions([data.firstQuestion]);
        setCurrentQuestion(data.firstQuestion);
        setQuestionIndex(0);
        setAnswers({});
        setIsInterviewActive(true);
        setIsInterviewFinished(false);
        setLatestReport(null);
        setTimeRemainingSeconds(data.plan?.timePerQuestionSeconds || 180);
      } else {
        throw new Error(data.error || 'Failed to initialize interview session');
      }
    } catch (err) {
      console.error('Interview start failed:', err);
    } finally {
      setIsAiThinking(false);
      setActiveAgentName('Interview Conductor Agent');
    }
  };

  const submitAnswer = async (userResponse: string, inputMode: 'typed' | 'voice' | 'hybrid' = 'typed') => {
    if (!sessionId || !currentQuestion || isAiThinking) return;

    speech.stopSpeaking();
    speech.stopListening();

    const durationTaken = (plan?.timePerQuestionSeconds || 180) - timeRemainingSeconds;

    // Analyze speech for tone, pace, nervousness
    const speechMetrics = analyzeSpeech(userResponse, Math.max(5, durationTaken));
    const analysisComments = generateAnalysisComments(speechMetrics);

    setIsAiThinking(true);
    setActiveAgentName('Evaluation Agent');

    try {
      const data = await api.post('/api/interview/answer', {
        sessionId,
        userResponse,
        durationSeconds: Math.max(5, durationTaken),
        inputMode,
        speechAnalysis: {
          metrics: speechMetrics,
          comments: analysisComments,
        },
      });

      if (data.answer) {
        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: data.answer }));
        
        // Save answer to Supabase with retry
        try {
          await api.post('/api/sessions/save-answer', {
            sessionId,
            questionId: currentQuestion.id,
            userResponse,
            score: data.answer.evaluation?.score || 0,
            durationSeconds: Math.max(5, durationTaken),
          });
        } catch (error) {
          console.warn('Failed to persist answer to database:', error);
        }
      }

      if (data.isFinished) {
        setIsInterviewActive(false);
        setIsInterviewFinished(true);
        if (data.report) {
          setLatestReport(data.report);
          
          // Save report to Supabase with retry
          try {
            await api.post('/api/sessions/save-report', {
              sessionId,
              report: data.report,
            });
          } catch (error) {
            console.warn('Failed to persist report to database:', error);
          }
        }
      } else if (data.nextQuestion) {
        setQuestions((prev) => [...prev, data.nextQuestion]);
        setCurrentQuestion(data.nextQuestion);
        setQuestionIndex((prev) => prev + 1);
        setTimeRemainingSeconds(plan?.timePerQuestionSeconds || 180);
        speech.resetTranscript();
      }
    } catch (err) {
      console.error('Answer submission failed:', err);
    } finally {
      setIsAiThinking(false);
      setActiveAgentName('Interview Conductor Agent');
    }
  };

  const finishInterviewEarly = async () => {
    if (!sessionId) return;
    setIsAiThinking(true);
    setActiveAgentName('Report Generator Agent');

    try {
      const data = await api.get(`/api/interview/${sessionId}`);
      if (data.report) {
        setLatestReport(data.report);
      }
    } catch (err) {
      console.warn('Failed early finish report fetch:', err);
    } finally {
      setIsInterviewActive(false);
      setIsInterviewFinished(true);
      setIsAiThinking(false);
      setActiveAgentName('System Idle');
    }
  };

  const resetSession = () => {
    setSessionId(null);
    setSetupOptions(null);
    setPlan(null);
    setQuestions([]);
    setCurrentQuestion(null);
    setAnswers({});
    setQuestionIndex(0);
    setIsInterviewActive(false);
    setIsInterviewFinished(false);
    setLatestReport(null);
    speech.stopSpeaking();
    speech.stopListening();
  };

  return (
    <InterviewContext.Provider
      value={{
        sessionId,
        setupOptions,
        plan,
        currentQuestion,
        questions,
        answers,
        questionIndex,
        totalQuestions: plan?.totalQuestions || 5,
        timeRemainingSeconds,
        isAiThinking,
        activeAgentName,
        isInterviewActive,
        isInterviewFinished,
        latestReport,
        uploadedResume,
        speech,
        uploadResumeText,
        startInterview,
        submitAnswer,
        finishInterviewEarly,
        resetSession,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};
