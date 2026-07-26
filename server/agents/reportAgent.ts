import { getGeminiClient, GEMINI_MODEL } from '../config/gemini.js';
import { REPORT_GENERATOR_PROMPT } from '../prompts/report.prompt.js';
import { InterviewSession, InterviewQuestion, InterviewAnswer, InterviewReport } from '../../src/types/index.js';

export async function runReportGeneratorAgent(
  session: Partial<InterviewSession>,
  questions: InterviewQuestion[],
  answers: Record<string, InterviewAnswer>
): Promise<Partial<InterviewReport>> {
  const ai = getGeminiClient();

  const evaluatedAnswers = Object.values(answers).filter(a => a.evaluation);
  const scores = evaluatedAnswers.map(a => a.evaluation!.score);
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 75;

  const techScores = evaluatedAnswers.map(a => a.evaluation!.technicalAccuracy);
  const commScores = evaluatedAnswers.map(a => a.evaluation!.communication);
  const confScores = evaluatedAnswers.map(a => a.evaluation!.confidence);
  const compScores = evaluatedAnswers.map(a => a.evaluation!.completeness);
  const probScores = evaluatedAnswers.map(a => a.evaluation!.problemSolving);
  const bestScores = evaluatedAnswers.map(a => a.evaluation!.bestPractices);

  const calcAvg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 75;

  const metricsRadar = {
    technicalAccuracy: calcAvg(techScores),
    communication: calcAvg(commScores),
    confidence: calcAvg(confScores),
    completeness: calcAvg(compScores),
    problemSolving: calcAvg(probScores),
    bestPractices: calcAvg(bestScores),
  };

  try {
    const prompt = `${REPORT_GENERATOR_PROMPT}

SESSION DETAILS:
Role: ${session.jobRole}
Type: ${session.interviewType}
Calculated Average Score: ${avgScore}

METRICS:
${JSON.stringify(metricsRadar, null, 2)}

QUESTIONS AND EVALUATIONS:
${JSON.stringify(evaluatedAnswers.map(a => ({
  answer: a.userResponse.slice(0, 300),
  score: a.evaluation?.score,
  strengths: a.evaluation?.strengthsObserved,
  missingPoints: a.evaluation?.missingKeyPoints
})), null, 2)}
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
      overallScore: parsed.overallScore || avgScore,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : ['Solid foundational syntax', 'Structured communication style'],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : ['Edge case handling', 'Deeper trade-off analysis'],
      topicBreakdown: Array.isArray(parsed.topicBreakdown) ? parsed.topicBreakdown : [
        { topic: 'Core Concepts', score: metricsRadar.technicalAccuracy, status: metricsRadar.technicalAccuracy > 80 ? 'Mastered' : 'Proficient' },
        { topic: 'Problem Solving', score: metricsRadar.problemSolving, status: metricsRadar.problemSolving > 80 ? 'Mastered' : 'Proficient' },
        { topic: 'Best Practices', score: metricsRadar.bestPractices, status: metricsRadar.bestPractices > 85 ? 'Mastered' : 'Needs Improvement' }
      ]
    };
  } catch (error) {
    console.error('ReportGeneratorAgent error, fallback executed:', error);
    return {
      overallScore: avgScore,
      strengths: ['Clear articulate explanations', 'Good problem breakdown'],
      weaknesses: ['Deep architectural trade-offs', 'Performance benchmarks'],
      topicBreakdown: [
        { topic: 'Technical Fundamentals', score: metricsRadar.technicalAccuracy, status: 'Proficient' },
        { topic: 'Communication', score: metricsRadar.communication, status: 'Mastered' },
        { topic: 'System Design', score: metricsRadar.problemSolving, status: 'Needs Improvement' }
      ]
    };
  }
}
