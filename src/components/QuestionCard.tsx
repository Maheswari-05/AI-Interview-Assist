import React, { useState } from 'react';
import { InterviewQuestion } from '../types/index.js';
import { Clock, Code, Copy, Check, AlertCircle, HelpCircle } from 'lucide-react';

interface QuestionCardProps {
  question: InterviewQuestion;
  questionNumber: number;
  totalQuestions: number;
  timeRemainingSeconds: number;
  onReadAloud?: () => void;
  isSpeaking?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  timeRemainingSeconds,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleCopy = () => {
    if (question.codeSnippet) {
      navigator.clipboard.writeText(question.codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const difficultyColors = {
    Easy: 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20',
    Medium: 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20',
    Hard: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20',
  };

  return (
    <div className="card-editorial space-y-6" id="question-card">
      
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(181,155,122,0.12)] pb-5">
        
        <div className="flex items-center gap-3">
          <span className="px-3.5 py-2 rounded-xl gradient-primary text-white font-num font-bold text-sm shadow-warm-sm">
            Q{questionNumber} / {totalQuestions}
          </span>
          <span className={`px-3 py-1.5 rounded-lg border text-sm font-semibold font-heading ${difficultyColors[question.difficulty] || difficultyColors.Medium}`}>
            {question.difficulty}
          </span>
          {question.isFollowUp && (
            <span className="px-3 py-1.5 rounded-lg bg-[#B6844F]/10 text-[#B6844F] border border-[#B6844F]/20 text-sm font-medium font-heading">
              Adaptive Follow-up
            </span>
          )}
        </div>

        {/* Timer */}
        <div className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border font-num text-sm font-bold ${
          timeRemainingSeconds < 30
            ? 'bg-[#DC2626]/10 border-[#DC2626]/20 text-[#DC2626]'
            : 'glass-card text-[#57534E]'
        }`}>
          <Clock className="w-4 h-4" />
          <span>{formatTimer(timeRemainingSeconds)}</span>
        </div>
      </div>

      {/* Question Topic & Text */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#B6844F] uppercase tracking-wider">
          <HelpCircle className="w-4 h-4" />
          Topic: {question.topic}
        </div>
        <h2 className="text-xl sm:text-2xl font-semibold text-[#1C1917] leading-snug font-heading">
          {question.questionText}
        </h2>
      </div>

      {/* Code Snippet if applicable */}
      {question.codeSnippet && (
        <div className="rounded-xl bg-[#1C1917] border border-[#57534E]/20 overflow-hidden text-sm text-white shadow-warm">
          <div className="bg-[#28252 3] px-5 py-3 flex items-center justify-between border-b border-[#57534E]/20 text-[#A8A29E] font-mono">
            <span className="flex items-center gap-2">
              <Code className="w-4 h-4 text-[#B6844F]" /> Code Snippet
            </span>
            <button
              id="copy-code-btn"
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs hover:text-white transition-colors cursor-pointer"
            >
              {copiedCode ? <Check className="w-4 h-4 text-[#22C55E]" /> : <Copy className="w-4 h-4" />}
              {copiedCode ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-5 font-mono text-[#EAD8C0] overflow-x-auto leading-relaxed">
            <code>{question.codeSnippet}</code>
          </pre>
        </div>
      )}

      {/* Expected Key Points preview */}
      {question.expectedKeyPoints && question.expectedKeyPoints.length > 0 && (
        <div className="pt-4 border-t border-[rgba(181,155,122,0.12)] space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#57534E] font-heading">
            <AlertCircle className="w-4 h-4 text-[#A8A29E]" /> Target Evaluation Concepts
          </div>
          <div className="flex flex-wrap gap-2">
            {question.expectedKeyPoints.map((point, idx) => (
              <span key={idx} className="text-xs px-3 py-1.5 rounded-lg glass-card text-[#57534E] border border-[rgba(181,155,122,0.18)] font-mono">
                {point}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
