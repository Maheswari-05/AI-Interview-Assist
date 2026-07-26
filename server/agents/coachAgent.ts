import { getGeminiClient, GEMINI_MODEL } from '../config/gemini.js';
import { CAREER_COACH_PROMPT } from '../prompts/coach.prompt.js';
import { ExtractedResume, InterviewReport, CareerRoadmap } from '../../src/types/index.js';

export async function runCareerCoachAgent(
  report: InterviewReport,
  resume: ExtractedResume | null
): Promise<CareerRoadmap> {
  const ai = getGeminiClient();

  try {
    const prompt = `${CAREER_COACH_PROMPT}

INTERVIEW PERFORMANCE REPORT:
${JSON.stringify({
  jobRole: report.jobRole,
  experienceLevel: report.experienceLevel,
  overallScore: report.overallScore,
  metricsRadar: report.metricsRadar,
  strengths: report.strengths,
  weaknesses: report.weaknesses,
  topicBreakdown: report.topicBreakdown,
}, null, 2)}

RESUME WEAK AREAS:
${resume?.weakAreas ? JSON.stringify(resume.weakAreas) : 'None specified'}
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
      summary: parsed.summary || `Personalized learning roadmap for ${report.jobRole} position.`,
      weakTopicsTargeted: Array.isArray(parsed.weakTopicsTargeted) ? parsed.weakTopicsTargeted : report.weaknesses,
      recommendedProjects: Array.isArray(parsed.recommendedProjects) ? parsed.recommendedProjects : [
        {
          title: `Production ${report.jobRole} Microservice`,
          description: 'Build a production-grade service featuring caching, distributed tracing, and automated test coverage.',
          techStack: ['Node.js', 'TypeScript', 'Redis', 'Docker'],
          difficulty: 'Intermediate'
        }
      ],
      learningResources: Array.isArray(parsed.learningResources) ? parsed.learningResources : [
        { title: 'System Design Interview & Architecture Guide', type: 'Book', description: 'Master large-scale distributed systems principles.' },
        { title: 'Advanced Performance Optimization Masterclass', type: 'Course', description: 'Deep dive into memory leaks, profiling, and network latency reduction.' }
      ],
      suggestedBooks: Array.isArray(parsed.suggestedBooks) ? parsed.suggestedBooks : [
        'Designing Data-Intensive Applications by Martin Kleppmann',
        'Clean Code by Robert C. Martin'
      ],
      nextInterviewRecommendation: parsed.nextInterviewRecommendation || {
        recommendedRole: report.jobRole,
        targetDifficulty: 'Hard',
        focusAreas: report.weaknesses.slice(0, 3)
      }
    };
  } catch (error) {
    console.error('CareerCoachAgent error, fallback executed:', error);
    return {
      summary: `Targeted improvement plan designed to elevate your technical confidence in ${report.jobRole} interviews.`,
      weakTopicsTargeted: report.weaknesses,
      recommendedProjects: [
        {
          title: `Full-Stack Performance Dashboard`,
          description: 'Implement real-time streaming charts, server-side caching, and comprehensive end-to-end testing.',
          techStack: ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
          difficulty: 'Intermediate'
        }
      ],
      learningResources: [
        { title: 'Official Documentation & Best Practices', type: 'Documentation', description: 'Deep dive into official frameworks.' },
        { title: 'Mock Technical Interview Drills', type: 'Course', description: 'Practice live problem-solving aloud.' }
      ],
      suggestedBooks: [
        'Designing Data-Intensive Applications',
        'Refactoring: Improving the Design of Existing Code'
      ],
      nextInterviewRecommendation: {
        recommendedRole: report.jobRole,
        targetDifficulty: 'Medium',
        focusAreas: ['System Design', 'Performance Optimization']
      }
    };
  }
}
