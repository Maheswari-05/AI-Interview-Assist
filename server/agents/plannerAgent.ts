import { getGeminiClient, GEMINI_MODEL } from '../config/gemini.js';
import { INTERVIEW_PLANNER_PROMPT } from '../prompts/planner.prompt.js';
import { ExtractedResume, InterviewSetupOptions, InterviewPlan } from '../../src/types/index.js';

export async function runPlannerAgent(
  resume: ExtractedResume | null,
  setup: InterviewSetupOptions,
  sessionId: string
): Promise<InterviewPlan> {
  const ai = getGeminiClient();

  const numQuestions = setup.durationMinutes === 10 ? 4 : setup.durationMinutes === 20 ? 7 : 10;
  const targetTime = Math.floor((setup.durationMinutes * 60) / numQuestions);

  try {
    const prompt = `${INTERVIEW_PLANNER_PROMPT}

SETUP OPTIONS:
${JSON.stringify(setup, null, 2)}

CANDIDATE RESUME PROFILE:
${resume ? JSON.stringify({ skills: resume.skills, weakAreas: resume.weakAreas, strongAreas: resume.strongAreas, experienceYears: resume.experienceYears }) : 'No resume uploaded, create role-standard interview plan.'}
`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const text = response.text || '{}';
    const cleanJson = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleanJson);

    return {
      sessionId,
      strategySummary: parsed.strategySummary || `Targeted ${setup.interviewType} interview strategy tailored for ${setup.jobRole} (${setup.experienceLevel} level).`,
      totalQuestions: parsed.totalQuestions || numQuestions,
      timePerQuestionSeconds: parsed.timePerQuestionSeconds || targetTime,
      topics: Array.isArray(parsed.topics) && parsed.topics.length > 0 ? parsed.topics : [
        {
          topic: `${setup.jobRole} Core Concepts`,
          weight: 40,
          targetQuestions: Math.ceil(numQuestions * 0.4),
          difficultyDistribution: { easy: 1, medium: 2, hard: 0 }
        },
        {
          topic: 'System Design & State Architecture',
          weight: 30,
          targetQuestions: Math.floor(numQuestions * 0.3),
          difficultyDistribution: { easy: 0, medium: 2, hard: 1 }
        },
        {
          topic: 'Problem Solving & Optimization',
          weight: 30,
          targetQuestions: Math.floor(numQuestions * 0.3),
          difficultyDistribution: { easy: 0, medium: 1, hard: 1 }
        }
      ],
      focusAreas: Array.isArray(parsed.focusAreas) ? parsed.focusAreas : [`${setup.jobRole} Fundamentals`, 'Problem Solving', 'Best Practices'],
      progressionCurve: parsed.progressionCurve || 'Dynamic difficulty curve: Begins with conceptual validation, escalates to scenario problem solving.',
    };
  } catch (error) {
    console.error('PlannerAgent error, fallback executed:', error);
    return {
      sessionId,
      strategySummary: `Comprehensive ${setup.interviewType} evaluation for ${setup.jobRole} at ${setup.experienceLevel} level.`,
      totalQuestions: numQuestions,
      timePerQuestionSeconds: targetTime,
      topics: [
        { topic: 'Technical Fundamentals & Syntax', weight: 35, targetQuestions: Math.ceil(numQuestions * 0.35), difficultyDistribution: { easy: 1, medium: 1, hard: 0 } },
        { topic: 'Practical Problem Solving & Scenarios', weight: 40, targetQuestions: Math.floor(numQuestions * 0.4), difficultyDistribution: { easy: 0, medium: 2, hard: 1 } },
        { topic: 'Architecture & Code Quality', weight: 25, targetQuestions: Math.floor(numQuestions * 0.25), difficultyDistribution: { easy: 0, medium: 1, hard: 1 } },
      ],
      focusAreas: [`${setup.jobRole} Core`, 'Performance & Tradeoffs', 'Clean Architecture'],
      progressionCurve: 'Progressive ramp-up from foundation to architectural decisions.',
    };
  }
}
