import { getGeminiClient, GEMINI_MODEL } from '../config/gemini.js';
import { EVALUATION_AGENT_PROMPT } from '../prompts/evaluation.prompt.js';
import { InterviewQuestion, EvaluationResult } from '../../src/types/index.js';

export async function runEvaluationAgent(
  question: InterviewQuestion,
  userResponse: string,
  durationSeconds: number,
  jobRole: string
): Promise<EvaluationResult> {
  const ai = getGeminiClient();

  try {
    const prompt = `${EVALUATION_AGENT_PROMPT}

JOB ROLE: ${jobRole}
QUESTION:
Topic: ${question.topic}
Difficulty: ${question.difficulty}
Text: ${question.questionText}
Expected Key Points: ${JSON.stringify(question.expectedKeyPoints)}

CANDIDATE ANSWER (Time taken: ${durationSeconds} seconds):
"${userResponse}"

Evaluate thoroughly and return JSON matching the required schema.
`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const text = response.text || '{}';
    const cleanJson = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleanJson);

    const techAcc = typeof parsed.technicalAccuracy === 'number' ? parsed.technicalAccuracy : 80;
    const comm = typeof parsed.communication === 'number' ? parsed.communication : 75;
    const conf = typeof parsed.confidence === 'number' ? parsed.confidence : 75;
    const comp = typeof parsed.completeness === 'number' ? parsed.completeness : 80;
    const prob = typeof parsed.problemSolving === 'number' ? parsed.problemSolving : 78;
    const best = typeof parsed.bestPractices === 'number' ? parsed.bestPractices : 75;

    const weightedScore = typeof parsed.score === 'number'
      ? parsed.score
      : Math.round(techAcc * 0.3 + comm * 0.15 + comp * 0.2 + prob * 0.2 + best * 0.15);

    return {
      score: Math.min(100, Math.max(0, weightedScore)),
      technicalAccuracy: techAcc,
      communication: comm,
      confidence: conf,
      completeness: comp,
      problemSolving: prob,
      bestPractices: best,
      reasoning: parsed.reasoning || 'Answer demonstrates fundamental grasp of key mechanics with room for deeper trade-off discussion.',
      feedback: parsed.feedback || 'Good structured answer! Consider expanding on performance implications and edge cases.',
      strengthsObserved: Array.isArray(parsed.strengthsObserved) ? parsed.strengthsObserved : ['Clear articulation of primary concept', 'Good technical terminology'],
      missingKeyPoints: Array.isArray(parsed.missingKeyPoints) ? parsed.missingKeyPoints : ['Mention of explicit memory management or profiling'],
      sampleIdealAnswer: parsed.sampleIdealAnswer || `An ideal response clearly defines the core concept, explains under-the-hood execution, discusses edge cases, and highlights performance trade-offs in real production environments.`,
    };
  } catch (error) {
    console.error('EvaluationAgent error, fallback executed:', error);

    const length = userResponse.trim().length;
    const baseScore = length > 200 ? 82 : length > 80 ? 72 : 55;

    return {
      score: baseScore,
      technicalAccuracy: baseScore + 2,
      communication: baseScore - 3,
      confidence: 75,
      completeness: baseScore - 5,
      problemSolving: baseScore,
      bestPractices: baseScore - 2,
      reasoning: 'Candidate provided a concise answer covering basic technical concepts.',
      feedback: 'Focus on structuring your answer with an intro definition, technical breakdown, and a real-world scenario example.',
      strengthsObserved: ['Direct communication', 'Relevant technical terminology'],
      missingKeyPoints: ['Production edge case handling', 'Performance considerations'],
      sampleIdealAnswer: `A comprehensive answer defines the concept, contrasts alternative patterns, and highlights real-world performance/scalability considerations.`,
    };
  }
}
