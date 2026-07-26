import { getGeminiClient, GEMINI_MODEL } from '../config/gemini.js';
import { QUESTION_GENERATOR_PROMPT } from '../prompts/question.prompt.js';
import { ExtractedResume, InterviewSetupOptions, InterviewPlan, InterviewQuestion, InterviewAnswer } from '../../src/types/index.js';

export async function runQuestionGeneratorAgent(
  setup: InterviewSetupOptions,
  plan: InterviewPlan,
  resume: ExtractedResume | null,
  previousQuestions: InterviewQuestion[],
  previousAnswers: Record<string, InterviewAnswer>,
  currentQuestionIndex: number,
  sessionId: string
): Promise<InterviewQuestion> {
  const ai = getGeminiClient();

  const questionNum = currentQuestionIndex + 1;
  const lastQ = previousQuestions[previousQuestions.length - 1];
  const lastAns = lastQ ? previousAnswers[lastQ.id] : null;

  try {
    const prompt = `${QUESTION_GENERATOR_PROMPT}

CONTEXT FOR QUESTION #${questionNum}:
Target Role: ${setup.jobRole}
Experience Level: ${setup.experienceLevel}
Interview Type: ${setup.interviewType}
Difficulty Mode: ${setup.difficulty}

INTERVIEW STRATEGY:
${JSON.stringify(plan, null, 2)}

CANDIDATE WEAK AREAS:
${resume?.weakAreas ? JSON.stringify(resume.weakAreas) : 'None provided'}

PREVIOUS QUESTION (IF ANY):
${lastQ ? JSON.stringify(lastQ) : 'This is the first question of the interview.'}

PREVIOUS CANDIDATE ANSWER & EVALUATION:
${lastAns ? JSON.stringify(lastAns) : 'None'}

INSTRUCTIONS:
Generate Question #${questionNum}. Make it specific, dynamic, and non-repetitive.
If the previous answer score was < 60, create a follow-up probing the missed core concept.
If score was > 85, escalate difficulty with an edge-case or high-throughput scenario.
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
      id: `q_${sessionId}_${questionNum}_${Date.now()}`,
      sessionId,
      questionNumber: questionNum,
      topic: parsed.topic || `${setup.jobRole} Practice`,
      questionText: parsed.questionText || `Explain key architectural considerations when building scalable systems in ${setup.jobRole}.`,
      difficulty: parsed.difficulty || (questionNum <= 2 ? 'Easy' : questionNum <= 5 ? 'Medium' : 'Hard'),
      expectedKeyPoints: Array.isArray(parsed.expectedKeyPoints) ? parsed.expectedKeyPoints : ['Core mechanics', 'Performance impact', 'Best practices'],
      codeSnippet: parsed.codeSnippet || undefined,
      isFollowUp: Boolean(parsed.isFollowUp),
      parentQuestionId: lastQ ? lastQ.id : undefined,
    };
  } catch (error) {
    console.error('QuestionGeneratorAgent error, fallback executed:', error);

    const fallbackQuestions: Record<string, string[]> = {
      'Frontend Developer': [
        'How does React handle reconciliation and Virtual DOM diffing under the hood? Explain how the Fiber architecture prevents blocking the main thread.',
        'Compare SSR, SSG, and Client-Side Rendering in terms of Core Web Vitals, SEO, and memory overhead.',
        'Explain event delegation, event bubbling, and capture phases in modern DOM manipulation.',
        'How would you optimize a React app suffering from frequent layout shifts and re-renders during high-frequency WebSocket updates?'
      ],
      'Backend Developer': [
        'How do database indexes (B-Tree vs Hash) improve read performance, and what trade-offs do they introduce during high-volume write spikes?',
        'Explain the difference between optimistic and pessimistic locking in relational databases with an example.',
        'How would you design a distributed rate-limiter using Redis and sliding window counters?',
        'Explain the Event Loop in Node.js, detailing the libuv threadpool and phase execution sequence.'
      ],
      'AI Engineer': [
        'What is the mathematical mechanism behind Attention in Transformers (Self-Attention vs Cross-Attention)?',
        'Compare Retrieval-Augmented Generation (RAG) with Fine-Tuning for domain-specific LLM adaptation.',
        'How do vector databases perform approximate nearest neighbor (ANN) searches using HNSW or IVF indexes?',
        'What strategies reduce hallucination and latency in real-time streaming LLM applications?'
      ]
    };

    const roleQuestions = fallbackQuestions[setup.jobRole] || fallbackQuestions['Frontend Developer'];
    const selectedText = roleQuestions[(questionNum - 1) % roleQuestions.length];

    return {
      id: `q_${sessionId}_${questionNum}_${Date.now()}`,
      sessionId,
      questionNumber: questionNum,
      topic: `${setup.jobRole} Technical Scenarios`,
      questionText: selectedText,
      difficulty: questionNum === 1 ? 'Easy' : questionNum <= 4 ? 'Medium' : 'Hard',
      expectedKeyPoints: ['Technical precision', 'Architectural trade-offs', 'Best practices'],
      isFollowUp: false,
    };
  }
}
