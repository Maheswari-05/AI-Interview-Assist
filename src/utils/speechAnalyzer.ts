/**
 * Speech Analysis Utility
 * Analyzes user responses for tone, pace, nervousness, confidence, and delivery quality
 */

export interface SpeechAnalysisMetrics {
  wordCount: number;
  characterCount: number;
  averageWordLength: number;
  pauseCount: number;
  estimatedPaceWordsPerMinute: number;
  fillerWords: number; // um, uh, like, you know, etc.
  hesitationIndicators: number; // "uh", "er", "hmm", etc.
  nervousnessScore: number; // 0-100
  confidenceScore: number; // 0-100
  clarityScore: number; // 0-100
  tone: 'professional' | 'casual' | 'nervous' | 'excited' | 'neutral';
  paceAssessment: 'too_slow' | 'too_fast' | 'optimal';
  estimatedDurationSeconds: number;
}

export interface SpeechAnalysisComments {
  nervousness: string;
  pace: string;
  tone: string;
  clarity: string;
  confidence: string;
  filler: string;
  overall: string;
  suggestions: string[];
}

// Common filler words and hesitation indicators
const FILLER_WORDS = [
  'um',
  'uh',
  'like',
  'you know',
  'basically',
  'actually',
  'literally',
  'er',
  'hmm',
  'so like',
  'kind of',
  'sort of',
  'i mean',
  'well',
];

const HESITATION_PATTERNS = ['uh', 'um', 'er', 'hmm', '...', 'erm'];

const CONFIDENCE_WORDS = [
  'definitely',
  'certainly',
  'absolutely',
  'clearly',
  'obviously',
  'undoubtedly',
  'confident',
  'strong',
  'successful',
  'accomplished',
];

const NERVOUS_INDICATORS = [
  'sorry',
  'actually',
  'um',
  'uh',
  'like',
  'i think',
  'i guess',
  'maybe',
  'not sure',
  'kind of',
  'sort of',
];

/**
 * Analyze speech/text response
 */
export function analyzeSpeech(
  text: string,
  durationSeconds: number = 0
): SpeechAnalysisMetrics {
  const lowerText = text.toLowerCase().trim();

  // Basic metrics
  const wordCount = lowerText.split(/\s+/).length;
  const characterCount = lowerText.length;
  const averageWordLength = characterCount / wordCount;

  // Pause analysis (represented by '...', 'um', 'uh')
  const pauseCount =
    (lowerText.match(/\.\.\./g) || []).length +
    (lowerText.match(/\b(um|uh|er)\b/g) || []).length;

  // Filler words
  const fillerCount = FILLER_WORDS.reduce((count, filler) => {
    const regex = new RegExp(`\\b${filler}\\b`, 'gi');
    return count + (lowerText.match(regex) || []).length;
  }, 0);

  // Hesitation indicators
  const hesitationCount = HESITATION_PATTERNS.reduce((count, pattern) => {
    const regex = new RegExp(`\\b${pattern}\\b`, 'gi');
    return count + (lowerText.match(regex) || []).length;
  }, 0);

  // Calculate pace (words per minute)
  const estimatedPaceWPM =
    durationSeconds > 0
      ? Math.round((wordCount / durationSeconds) * 60)
      : wordCount;

  // Nervousness score (0-100)
  // Based on: hesitations, filler words, uncertain language
  let nervousnessScore = 0;
  nervousnessScore += Math.min(hesitationCount * 3, 30); // Max 30 points
  nervousnessScore += Math.min(fillerCount * 2, 25); // Max 25 points

  const nervousWordMatches = NERVOUS_INDICATORS.reduce((count, word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    return count + (lowerText.match(regex) || []).length;
  }, 0);
  nervousnessScore += Math.min(nervousWordMatches * 1.5, 25); // Max 25 points
  nervousnessScore += pauseCount * 2; // Additional points for pauses
  nervousnessScore = Math.min(nervousnessScore, 100);

  // Confidence score (0-100)
  // Based on: confident language, clear assertions, structured responses
  let confidenceScore = 50; // Start at neutral
  const confidenceWordMatches = CONFIDENCE_WORDS.reduce((count, word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    return count + (lowerText.match(regex) || []).length;
  }, 0);
  confidenceScore += confidenceWordMatches * 5;

  // Add points for well-structured responses (multiple sentences)
  const sentenceCount = (lowerText.match(/[.!?]/g) || []).length;
  if (sentenceCount > wordCount / 15) confidenceScore += 15;

  // Deduct points for uncertainties
  confidenceScore -= nervousnessScore * 0.3;
  confidenceScore = Math.max(0, Math.min(confidenceScore, 100));

  // Clarity score (0-100)
  // Based on: word count, sentence structure, lack of fillers
  let clarityScore = 70; // Start at decent
  clarityScore -= fillerCount * 2; // Deduct for fillers
  clarityScore -= pauseCount * 1; // Deduct for pauses

  if (averageWordLength < 4) clarityScore += 10; // Bonus for simple words
  if (sentenceCount < wordCount / 20) clarityScore -= 15; // Deduct for run-on sentences

  clarityScore = Math.max(0, Math.min(clarityScore, 100));

  // Determine tone
  let tone: 'professional' | 'casual' | 'nervous' | 'excited' | 'neutral' =
    'neutral';
  if (nervousnessScore > 70) {
    tone = 'nervous';
  } else if (confidenceScore > 75) {
    tone = 'professional';
  } else if (fillerCount > wordCount * 0.1) {
    tone = 'casual';
  }

  // Assess pace
  let paceAssessment: 'too_slow' | 'too_fast' | 'optimal' = 'optimal';
  if (estimatedPaceWPM < 100) paceAssessment = 'too_slow';
  if (estimatedPaceWPM > 160) paceAssessment = 'too_fast';

  return {
    wordCount,
    characterCount,
    averageWordLength,
    pauseCount,
    estimatedPaceWordsPerMinute: estimatedPaceWPM,
    fillerWords: fillerCount,
    hesitationIndicators: hesitationCount,
    nervousnessScore: Math.round(nervousnessScore),
    confidenceScore: Math.round(confidenceScore),
    clarityScore: Math.round(clarityScore),
    tone,
    paceAssessment,
    estimatedDurationSeconds: durationSeconds,
  };
}

/**
 * Generate human-readable comments from analysis
 */
export function generateAnalysisComments(
  metrics: SpeechAnalysisMetrics
): SpeechAnalysisComments {
  const comments: SpeechAnalysisComments = {
    nervousness: '',
    pace: '',
    tone: '',
    clarity: '',
    confidence: '',
    filler: '',
    overall: '',
    suggestions: [],
  };

  // Nervousness feedback
  if (metrics.nervousnessScore > 75) {
    comments.nervousness =
      'You seem quite nervous. Try to take a deep breath and speak slowly. Remember, the interviewer wants to hear your thoughts!';
    comments.suggestions.push('Practice relaxation techniques before interviews');
    comments.suggestions.push('Slow down your speech pace');
  } else if (metrics.nervousnessScore > 50) {
    comments.nervousness =
      'Some nervousness detected. This is normal, but try to project more confidence in your responses.';
    comments.suggestions.push('Use more assertive language');
  } else {
    comments.nervousness =
      'Great! You sound calm and composed. This is a great sign!';
  }

  // Pace feedback
  if (metrics.paceAssessment === 'too_fast') {
    comments.pace =
      'You\'re speaking too quickly. Slow down to allow the interviewer to follow your thoughts clearly.';
    comments.suggestions.push('Consciously slow your speech rate');
    comments.suggestions.push('Pause between sentences');
  } else if (metrics.paceAssessment === 'too_slow') {
    comments.pace =
      'Your pace is quite slow. Try to speak a bit faster to maintain engagement.';
    comments.suggestions.push('Increase your speaking pace slightly');
  } else {
    comments.pace =
      'Excellent pace! You\'re speaking at just the right speed.';
  }

  // Tone feedback
  if (metrics.tone === 'professional') {
    comments.tone =
      'Professional tone detected. You sound knowledgeable and prepared!';
  } else if (metrics.tone === 'nervous') {
    comments.tone =
      'Your tone sounds nervous. Try to sound more confident and assured.';
  } else if (metrics.tone === 'casual') {
    comments.tone =
      'Your tone is casual. Consider being more formal for professional interviews.';
    comments.suggestions.push('Use more professional language');
  } else {
    comments.tone = 'Your tone is neutral. You could add more personality.';
  }

  // Clarity feedback
  if (metrics.clarityScore > 80) {
    comments.clarity =
      'Excellent clarity! Your message is very clear and easy to follow.';
  } else if (metrics.clarityScore > 60) {
    comments.clarity =
      'Your answer is mostly clear. Try to be more concise and structured.';
  } else {
    comments.clarity =
      'Some clarity issues detected. Consider organizing your thoughts better before answering.';
    comments.suggestions.push('Structure your answer: intro, main points, conclusion');
  }

  // Confidence feedback
  if (metrics.confidenceScore > 75) {
    comments.confidence =
      'You sound very confident! Great delivery of your response.';
  } else if (metrics.confidenceScore > 50) {
    comments.confidence =
      'Moderate confidence level. You can improve by using more decisive language.';
  } else {
    comments.confidence =
      'Your response lacks confidence. Use assertive language and avoid hedging.';
    comments.suggestions.push('Avoid phrases like "I think", "maybe", "sort of"');
  }

  // Filler words feedback
  if (metrics.fillerWords > metrics.wordCount * 0.15) {
    comments.filler = `You used ${metrics.fillerWords} filler words (um, uh, like, etc.). Try to minimize these.`;
    comments.suggestions.push('Practice pausing instead of using filler words');
  } else if (metrics.fillerWords > metrics.wordCount * 0.05) {
    comments.filler = `Moderate use of filler words (${metrics.fillerWords} instances). Try to reduce them.`;
  } else {
    comments.filler = 'Great job minimizing filler words!';
  }

  // Overall assessment
  const avgScore =
    (metrics.nervousnessScore +
      metrics.confidenceScore +
      metrics.clarityScore) /
    3;
  if (avgScore > 75) {
    comments.overall =
      'Excellent response! Strong delivery with good structure and confidence.';
  } else if (avgScore > 60) {
    comments.overall =
      'Good response with room for improvement. Focus on the suggestions above.';
  } else {
    comments.overall =
      'Needs improvement. Review the suggestions and practice more.';
  }

  return comments;
}

export default {
  analyzeSpeech,
  generateAnalysisComments,
};
