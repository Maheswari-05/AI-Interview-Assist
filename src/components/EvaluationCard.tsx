import React, { useState } from 'react';
import { EvaluationResult } from '../types/index.js';
import { CheckCircle, AlertTriangle, Lightbulb, Trophy, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';

interface EvaluationCardProps {
  evaluation: EvaluationResult;
}

export const EvaluationCard: React.FC<EvaluationCardProps> = ({ evaluation }) => {
  const [showIdeal, setShowIdeal] = useState(false);

  const scoreColor =
    evaluation.score >= 85
      ? 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/20'
      : evaluation.score >= 70
      ? 'text-[#D97706] bg-[#D97706]/10 border-[#D97706]/20'
      : 'text-[#DC2626] bg-[#DC2626]/10 border-[#DC2626]/20';

  const metricsList = [
    { label: 'Technical Accuracy', val: evaluation.technicalAccuracy },
    { label: 'Communication', val: evaluation.communication },
    { label: 'Confidence', val: evaluation.confidence },
    { label: 'Completeness', val: evaluation.completeness },
    { label: 'Problem Solving', val: evaluation.problemSolving },
    { label: 'Best Practices', val: evaluation.bestPractices },
  ];

  return (
    <div className="card-floating space-y-6" id="evaluation-card">
      
      {/* Header & Overall Score */}
      <div className="flex flex-wrap items-center justify-between gap-5 border-b border-[rgba(181,155,122,0.12)] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-[#B6844F]" />
            <h3 className="text-lg font-semibold text-[#1C1917] font-heading">Evaluation Analysis</h3>
          </div>
          <p className="text-sm text-[#A8A29E] mt-1.5 font-heading">Scored across six key technical competencies</p>
        </div>

        <div className={`px-5 py-3 rounded-xl border font-num text-3xl font-bold flex items-center gap-2 shadow-warm-sm ${scoreColor}`}>
          <span>{evaluation.score}</span>
          <span className="text-sm font-normal text-[#A8A29E]">/ 100</span>
        </div>
      </div>

      {/* 6 Metric Pillars - Varied Design */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {metricsList.map((m, idx) => (
          <div key={m.label} className={`p-4 rounded-xl border space-y-2.5 ${
            idx % 2 === 0 ? 'bg-white' : 'glass-card'
          } border-[rgba(181,155,122,0.15)]`}>
            <div className="flex justify-between items-center text-xs text-[#57534E] font-medium font-heading">
              <span>{m.label}</span>
              <span className="font-num font-bold text-[#1C1917] text-sm">{m.val}%</span>
            </div>
            <div className="w-full h-2 bg-[#EAD8C0]/30 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  m.val >= 80 ? 'gradient-primary' : m.val >= 65 ? 'bg-[#D97706]' : 'bg-[#DC2626]'
                }`}
                style={{ width: `${m.val}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Reasoning & Constructive Feedback */}
      <div className="space-y-4 text-sm leading-relaxed">
        <div className="card-minimal space-y-2 bg-[#F7EFE4]/50">
          <p className="font-semibold text-[#B6844F] uppercase tracking-wider text-xs font-heading">Evaluator Reasoning</p>
          <p className="text-[#57534E]">{evaluation.reasoning}</p>
        </div>

        <div className="p-5 rounded-xl bg-[#B6844F]/5 border border-[#B6844F]/15 space-y-2">
          <p className="font-semibold text-[#B6844F] uppercase tracking-wider text-xs flex items-center gap-2 font-heading">
            <Lightbulb className="w-4 h-4" /> Coaching Recommendation
          </p>
          <p className="text-[#1C1917]">{evaluation.feedback}</p>
        </div>
      </div>

      {/* Strengths vs Missing Points - Split Editorial Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        {evaluation.strengthsObserved?.length > 0 && (
          <div className="p-5 rounded-xl bg-[#22C55E]/5 border border-[#22C55E]/15 space-y-3">
            <p className="font-semibold text-[#22C55E] flex items-center gap-2 text-sm font-heading">
              <CheckCircle className="w-4 h-4" /> Strengths Observed
            </p>
            <ul className="space-y-2 text-[#57534E] list-none">
              {evaluation.strengthsObserved.map((s, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#22C55E] mt-1">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {evaluation.missingKeyPoints?.length > 0 && (
          <div className="p-5 rounded-xl bg-[#DC2626]/5 border border-[#DC2626]/15 space-y-3">
            <p className="font-semibold text-[#DC2626] flex items-center gap-2 text-sm font-heading">
              <AlertTriangle className="w-4 h-4" /> Areas to Strengthen
            </p>
            <ul className="space-y-2 text-[#57534E] list-none">
              {evaluation.missingKeyPoints.map((m, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#DC2626] mt-1">•</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Benchmark Sample Ideal Answer Toggle */}
      {evaluation.sampleIdealAnswer && (
        <div className="border-t border-[rgba(181,155,122,0.12)] pt-5">
          <button
            id="toggle-ideal-answer-btn"
            onClick={() => setShowIdeal(!showIdeal)}
            className="flex items-center justify-between w-full text-sm font-semibold text-[#B6844F] hover:text-[#9D7345] transition-colors p-4 glass-card rounded-xl border border-[rgba(181,155,122,0.18)] cursor-pointer font-heading"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> View Benchmark Sample Answer
            </span>
            {showIdeal ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>

          {showIdeal && (
            <div className="mt-4 p-6 bg-[#1C1917] rounded-xl border border-[#57534E]/20 text-sm text-[#EAD8C0] leading-relaxed font-mono shadow-warm">
              <p className="text-xs text-[#B6844F] font-sans font-semibold uppercase tracking-wider mb-3">Senior Level Response:</p>
              <p>{evaluation.sampleIdealAnswer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
