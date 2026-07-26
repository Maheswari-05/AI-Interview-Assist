import React from 'react';
import {
  Heart,
  Zap,
  MessageCircle,
  Volume2,
  Lightbulb,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import {
  SpeechAnalysisMetrics,
  SpeechAnalysisComments,
} from '../utils/speechAnalyzer.js';

interface SpeechAnalysisCardProps {
  metrics: SpeechAnalysisMetrics;
  comments: SpeechAnalysisComments;
  isLoading?: boolean;
}

/**
 * SpeechAnalysisCard Component
 * Displays detailed analysis of user's speech including nervousness, pace, tone, etc.
 */
export const SpeechAnalysisCard: React.FC<SpeechAnalysisCardProps> = ({
  metrics,
  comments,
  isLoading = false,
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-[#22C55E]';
    if (score >= 60) return 'text-[#F59E0B]';
    return 'text-[#DC2626]';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 75) return 'bg-[#22C55E]/10';
    if (score >= 60) return 'bg-[#F59E0B]/10';
    return 'bg-[#DC2626]/10';
  };

  return (
    <div className="space-y-6">
      {/* Overall Assessment */}
      <div className="card-floating space-y-4">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-[#B6844F] flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-[#1C1917] font-heading">
              Overall Assessment
            </p>
            <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
              {comments.overall}
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Nervousness */}
        <div
          className={`p-4 rounded-xl ${getScoreBgColor(100 - metrics.nervousnessScore)} border border-[rgba(181,155,122,0.18)]`}
        >
          <div className="flex items-center justify-between mb-2">
            <Heart className="w-4 h-4 text-[#DC2626]" />
            <span className={`text-lg font-bold font-num ${getScoreColor(100 - metrics.nervousnessScore)}`}>
              {100 - metrics.nervousnessScore}
            </span>
          </div>
          <p className="text-xs font-semibold text-[#57534E] uppercase tracking-wider">
            Calmness
          </p>
          <p className="text-xs text-[#A8A29E] mt-1">
            (Lower nervousness = {metrics.nervousnessScore}%)
          </p>
        </div>

        {/* Confidence */}
        <div
          className={`p-4 rounded-xl ${getScoreBgColor(metrics.confidenceScore)} border border-[rgba(181,155,122,0.18)]`}
        >
          <div className="flex items-center justify-between mb-2">
            <Zap className="w-4 h-4 text-[#F59E0B]" />
            <span className={`text-lg font-bold font-num ${getScoreColor(metrics.confidenceScore)}`}>
              {metrics.confidenceScore}
            </span>
          </div>
          <p className="text-xs font-semibold text-[#57534E] uppercase tracking-wider">
            Confidence
          </p>
        </div>

        {/* Clarity */}
        <div
          className={`p-4 rounded-xl ${getScoreBgColor(metrics.clarityScore)} border border-[rgba(181,155,122,0.18)]`}
        >
          <div className="flex items-center justify-between mb-2">
            <MessageCircle className="w-4 h-4 text-[#3B82F6]" />
            <span className={`text-lg font-bold font-num ${getScoreColor(metrics.clarityScore)}`}>
              {metrics.clarityScore}
            </span>
          </div>
          <p className="text-xs font-semibold text-[#57534E] uppercase tracking-wider">
            Clarity
          </p>
        </div>

        {/* Pace */}
        <div
          className={`p-4 rounded-xl ${
            metrics.paceAssessment === 'optimal'
              ? 'bg-[#22C55E]/10'
              : 'bg-[#F59E0B]/10'
          } border border-[rgba(181,155,122,0.18)]`}
        >
          <div className="flex items-center justify-between mb-2">
            <Volume2 className="w-4 h-4 text-[#B6844F]" />
            <span className="text-lg font-bold font-num text-[#57534E]">
              {metrics.estimatedPaceWordsPerMinute}
            </span>
          </div>
          <p className="text-xs font-semibold text-[#57534E] uppercase tracking-wider">
            WPM
          </p>
          <p className="text-xs text-[#A8A29E] mt-1">
            {metrics.paceAssessment === 'optimal' ? '✓ Good pace' : metrics.paceAssessment === 'too_fast' ? '⚡ Too fast' : '🐢 Too slow'}
          </p>
        </div>
      </div>

      {/* Detailed Feedback */}
      <div className="space-y-4">
        {/* Nervousness */}
        <div className="card-floating space-y-2">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#DC2626]" />
            <p className="font-semibold text-[#1C1917] font-heading text-sm">
              Nervousness & Calmness
            </p>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {comments.nervousness}
          </p>
        </div>

        {/* Pace */}
        <div className="card-floating space-y-2">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#B6844F]" />
            <p className="font-semibold text-[#1C1917] font-heading text-sm">
              Speech Pace
            </p>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {comments.pace}
          </p>
        </div>

        {/* Tone */}
        <div className="card-floating space-y-2">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#3B82F6]" />
            <p className="font-semibold text-[#1C1917] font-heading text-sm">
              Tone & Professionalism
            </p>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {comments.tone}
          </p>
        </div>

        {/* Clarity */}
        <div className="card-floating space-y-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#3B82F6]" />
            <p className="font-semibold text-[#1C1917] font-heading text-sm">
              Message Clarity
            </p>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {comments.clarity}
          </p>
        </div>

        {/* Confidence */}
        <div className="card-floating space-y-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#F59E0B]" />
            <p className="font-semibold text-[#1C1917] font-heading text-sm">
              Confidence Level
            </p>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {comments.confidence}
          </p>
        </div>

        {/* Filler Words */}
        <div className="card-floating space-y-2">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#9333EA]" />
            <p className="font-semibold text-[#1C1917] font-heading text-sm">
              Filler Words & Hesitations
            </p>
          </div>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {comments.filler}
          </p>
          <p className="text-xs text-[#A8A29E] mt-2">
            Detected: {metrics.fillerWords} filler words, {metrics.hesitationIndicators} hesitation indicators
          </p>
        </div>
      </div>

      {/* Suggestions */}
      {comments.suggestions.length > 0 && (
        <div className="card-floating space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#22C55E]" />
            <p className="font-semibold text-[#1C1917] font-heading text-sm">
              Improvement Suggestions
            </p>
          </div>
          <ul className="space-y-2">
            {comments.suggestions.map((suggestion, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-sm text-[#57534E]"
              >
                <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#B6844F] mt-1.5" />
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Stats Summary */}
      <div className="card-floating bg-[#B6844F]/5 border border-[#B6844F]/10 space-y-2 text-xs text-[#57534E]">
        <p>
          <strong>Response Stats:</strong> {metrics.wordCount} words,{' '}
          {metrics.characterCount} characters, ~{metrics.estimatedDurationSeconds}s
          duration
        </p>
        <p>
          <strong>Speaking Metrics:</strong> Average word length:{' '}
          {metrics.averageWordLength.toFixed(1)} chars, Speech pace:{' '}
          {metrics.estimatedPaceWordsPerMinute} WPM
        </p>
      </div>
    </div>
  );
};

export default SpeechAnalysisCard;
