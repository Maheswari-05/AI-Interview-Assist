import React, { useState, useEffect, useRef } from 'react';
import { InterviewReport } from '../types/index.js';
import { RadarMetrics } from '../components/RadarMetrics.js';
import { SpeechAnalysisCard } from '../components/SpeechAnalysisCard.js';
import { Trophy, CheckCircle, AlertTriangle, BookOpen, Download, ArrowLeft, Sparkles, ChevronDown, ChevronUp, Loader2, Printer, FileText, Copy, TrendingUp } from 'lucide-react';
import { PDFExporter } from '../utils/pdfExporter.js';
import { SpeechAnalysisMetrics, SpeechAnalysisComments } from '../utils/speechAnalyzer.js';

interface InterviewResultPageProps {
  sessionId?: string;
  onNavigate: (page: string) => void;
}

export const InterviewResultPage: React.FC<InterviewResultPageProps> = ({ sessionId, onNavigate }) => {
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [expandedQ, setExpandedQ] = useState<number | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchId = sessionId || 'sess_demo_1';
    fetch(`/api/feedback/${fetchId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.sessionId) {
          setReport(data as InterviewReport);
        } else {
          fetch('/api/interview/history')
            .then((res) => res.json())
            .then((h) => {
              if (h.history && h.history[0]) setReport(h.history[0]);
            })
            .catch(console.warn);
        }
      })
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, [sessionId]);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showExportMenu && !(event.target as HTMLElement).closest('.export-menu')) {
        setShowExportMenu(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showExportMenu]);

  const handleDownloadPdf = async () => {
    if (!reportRef.current || !report) return;
    setIsGeneratingPdf(true);

    try {
      setExpandedQ(-1);
      await new Promise((resolve) => setTimeout(resolve, 300));

      const success = await PDFExporter.exportReportToPDF(reportRef.current, report, {
        quality: 'high',
        includeMetadata: true,
      });

      if (!success) {
        // Fallback to print dialog
        window.print();
      }
    } catch (error) {
      console.error('Error generating PDF report:', error);
      window.print();
    } finally {
      setIsGeneratingPdf(false);
      setExpandedQ(null);
      setShowExportMenu(false);
    }
  };

  const handleDownloadText = () => {
    if (!report) return;
    try {
      PDFExporter.downloadTextReport(report);
      setShowExportMenu(false);
    } catch (error) {
      console.error('Error downloading text report:', error);
    }
  };

  const handleCopyReport = async () => {
    if (!report) return;
    try {
      const success = await PDFExporter.copyReportToClipboard(report);
      if (success) {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }
    } catch (error) {
      console.error('Error copying report:', error);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  if (loading || !report) {
    return (
      <div className="py-24 text-center space-y-3 max-w-md mx-auto">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-medium text-slate-500">Generating report...</p>
      </div>
    );
  }

  const roadmap = report.careerCoachRoadmap;

  return (
    <div ref={reportRef} className="space-y-10 py-10 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto text-left bg-[#F7EFE4]" id="interview-report-page">
      
      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden no-print-pdf">
        <button
          onClick={() => onNavigate('dashboard')}
          className="text-sm font-semibold text-[#57534E] hover:text-[#1C1917] flex items-center gap-2 cursor-pointer transition-colors font-heading"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="flex items-center gap-3 relative">
          <button
            id="print-report-btn"
            onClick={handlePrintReport}
            className="px-4 py-2.5 rounded-xl glass-panel hover:bg-white text-[#57534E] border border-[rgba(181,155,122,0.25)] text-sm font-semibold shadow-warm-sm transition-all flex items-center gap-2 cursor-pointer font-heading"
            title="Print Report"
          >
            <Printer className="w-4 h-4 text-[#A8A29E]" />
            <span>Print</span>
          </button>

          {/* Export Dropdown */}
          <div className="relative export-menu">
            <button
              id="export-report-btn"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold shadow-warm hover:shadow-warm-lg transition-all flex items-center gap-2.5 cursor-pointer font-heading"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>

            {/* Export Menu Dropdown */}
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-warm-lg border border-[rgba(181,155,122,0.18)] overflow-hidden z-50">
                <button
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingPdf}
                  className="w-full flex items-start gap-3 px-4 py-3 hover:bg-[#F7EFE4] transition-colors text-left disabled:opacity-50 group border-b border-[rgba(181,155,122,0.12)]"
                >
                  <Download className="w-5 h-5 text-[#B6844F] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-[#1C1917] text-sm group-hover:text-[#B6844F] transition-colors">
                      {isGeneratingPdf ? 'Generating PDF...' : 'Download as PDF'}
                    </p>
                    <p className="text-xs text-[#A8A29E]">Full report with charts</p>
                  </div>
                </button>

                <button
                  onClick={handleDownloadText}
                  className="w-full flex items-start gap-3 px-4 py-3 hover:bg-[#F7EFE4] transition-colors text-left group border-b border-[rgba(181,155,122,0.12)]"
                >
                  <FileText className="w-5 h-5 text-[#9333EA] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-[#1C1917] text-sm group-hover:text-[#9333EA] transition-colors">Download as Text</p>
                    <p className="text-xs text-[#A8A29E]">Simple text format</p>
                  </div>
                </button>

                <button
                  onClick={handleCopyReport}
                  className="w-full flex items-start gap-3 px-4 py-3 hover:bg-[#F7EFE4] transition-colors text-left group"
                >
                  <Copy className="w-5 h-5 text-[#3B82F6] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-[#1C1917] text-sm group-hover:text-[#3B82F6] transition-colors">
                      {copySuccess ? 'Copied!' : 'Copy to Clipboard'}
                    </p>
                    <p className="text-xs text-[#A8A29E]">Share or paste anywhere</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            id="start-new-mock-btn"
            onClick={() => onNavigate('setup')}
            className="px-5 py-2.5 rounded-xl glass-dark text-white text-sm font-semibold transition-all flex items-center gap-2.5 cursor-pointer font-heading hover:scale-[1.02]"
          >
            <span>Next Mock</span>
          </button>
        </div>
      </div>

      {/* Header Banner - Premium Card */}
      <div className="card-floating flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-3 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/20 text-[#22C55E] text-sm font-semibold font-heading">
            <CheckCircle className="w-4 h-4" /> Evaluation Finalized
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-heading">Interview Evaluation Report</h1>
          <p className="text-sm sm:text-base text-[#57534E]">
            Target Role: <span className="text-[#1C1917] font-semibold font-heading">{report.jobRole}</span> ({report.experienceLevel}) • Session: {report.sessionId}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center p-6 rounded-2xl glass-card border border-[rgba(181,155,122,0.18)] min-w-[160px] shadow-warm-sm">
          <span className="text-xs uppercase text-[#A8A29E] font-semibold tracking-wider font-heading">Overall Score</span>
          <span className="text-5xl font-bold text-[#1C1917] font-num my-2">{report.overallScore}</span>
          <span className="text-xs text-[#A8A29E]">/ 100 Benchmark</span>
        </div>
      </div>

      {/* 2-Column Section: Radar Metrics & Strengths/Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Radar Chart Card - Editorial */}
        <div className="card-editorial space-y-5">
          <h3 className="text-xl font-semibold text-[#1C1917] flex items-center gap-3 font-heading">
            <Trophy className="w-5 h-5 text-[#B6844F]" /> Core Competency Analysis
          </h3>
          <p className="text-sm text-[#A8A29E]">Evaluation radar visualization</p>
          <RadarMetrics metrics={report.metricsRadar} />
        </div>

        {/* Strengths & Weaknesses - Floating */}
        <div className="card-floating space-y-8">
          
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#22C55E] flex items-center gap-2.5 uppercase tracking-wider font-heading">
              <CheckCircle className="w-5 h-5" /> Technical Strengths
            </h3>
            <div className="space-y-3">
              {report.strengths.map((s, idx) => (
                <div key={idx} className="glass-card border border-[rgba(181,155,122,0.18)] p-4 rounded-xl text-sm text-[#1C1917] font-medium">
                  • {s}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[rgba(181,155,122,0.12)]">
            <h3 className="text-sm font-semibold text-[#DC2626] flex items-center gap-2.5 uppercase tracking-wider font-heading">
              <AlertTriangle className="w-5 h-5" /> Areas for Improvement
            </h3>
            <div className="space-y-3">
              {report.weaknesses.map((w, idx) => (
                <div key={idx} className="glass-card border border-[rgba(181,155,122,0.18)] p-4 rounded-xl text-sm text-[#1C1917] font-medium">
                  • {w}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Career Coach Roadmap Section - Premium Card */}
      {roadmap && (
        <div className="card-floating space-y-8">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl gradient-primary text-white border border-[#B6844F]/20 shadow-warm">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-mono font-semibold uppercase text-[#B6844F] tracking-wider">Career Roadmap</span>
              <h2 className="text-2xl font-bold text-[#1C1917] font-heading">Tailored Action Plan</h2>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed glass-card p-5 rounded-xl border border-[rgba(181,155,122,0.18)]">
            {roadmap.summary}
          </p>

          {/* Recommended Projects */}
          {roadmap.recommendedProjects?.length > 0 && (
            <div className="space-y-5">
              <h3 className="text-sm font-semibold text-[#57534E] uppercase tracking-wider font-heading">Recommended Skill Projects:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {roadmap.recommendedProjects.map((p, idx) => (
                  <div key={idx} className="card-minimal space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm text-[#1C1917] font-heading">{p.title}</h4>
                      <span className="text-xs px-3 py-1 rounded-lg bg-[#B6844F]/10 text-[#B6844F] border border-[#B6844F]/20 font-mono font-semibold">
                        {p.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E]">{p.description}</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {p.techStack.map((t, tidx) => (
                        <span key={tidx} className="text-xs px-2.5 py-1 rounded-lg glass-card text-[#57534E] font-mono border border-[rgba(181,155,122,0.18)]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Books & Resources */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            {roadmap.learningResources?.length > 0 && (
              <div className="card-minimal space-y-4">
                <h4 className="font-semibold text-[#1C1917] flex items-center gap-2 font-heading">
                  <BookOpen className="w-5 h-5 text-[#B6844F]" /> Recommended Guides
                </h4>
                <ul className="space-y-3 text-[#57534E]">
                  {roadmap.learningResources.map((res, idx) => (
                    <li key={idx} className="border-b border-[rgba(181,155,122,0.12)] pb-3">
                      <p className="font-semibold text-[#B6844F] font-heading">{res.title} ({res.type})</p>
                      <p className="text-xs text-[#A8A29E] mt-1">{res.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {roadmap.suggestedBooks?.length > 0 && (
              <div className="card-minimal space-y-4">
                <h4 className="font-semibold text-[#1C1917] flex items-center gap-2 font-heading">
                  <BookOpen className="w-5 h-5 text-[#B6844F]" /> Recommended Books
                </h4>
                <ul className="space-y-2 text-[#57534E] list-disc list-inside">
                  {roadmap.suggestedBooks.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Question Breakdown Accordion */}
      {report.questions && report.questions.length > 0 && (
        <div className="card-floating space-y-4">
          <h3 className="text-lg font-semibold text-[#1C1917] flex items-center gap-2 font-heading">
            <BookOpen className="w-5 h-5 text-[#B6844F]" /> Question Evaluation Breakdown
          </h3>
          <div className="space-y-3">
            {report.questions.map(({ question, answer }, idx) => {
              const isExpanded = expandedQ === idx;
              return (
                <div key={idx} className="card-minimal border border-[rgba(181,155,122,0.18)] rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedQ(isExpanded ? null : idx)}
                    className="w-full p-5 flex items-center justify-between text-left hover:bg-[#F7EFE4] transition-colors cursor-pointer"
                  >
                    <div className="flex-1">
                      <span className="font-mono text-[#B6844F] font-semibold uppercase text-xs">Q{idx + 1} • {question.topic}</span>
                      <p className="font-semibold text-[#1C1917] text-sm mt-1">{question.questionText}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono font-bold text-[#1C1917] text-lg">
                        {answer?.evaluation?.score || 0} / 100
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-[#A8A29E]" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-[#A8A29E]" />
                      )}
                    </div>
                  </button>

                  {isExpanded && answer && (
                    <div className="p-6 border-t border-[rgba(181,155,122,0.12)] bg-[#FCFBF8] space-y-6">
                      {/* User's Response */}
                      <div>
                        <p className="font-semibold text-[#B6844F] uppercase text-xs tracking-wider font-heading">Your Answer:</p>
                        <p className="text-[#57534E] font-mono bg-white p-4 rounded-lg border border-[rgba(181,155,122,0.12)] mt-2 text-sm leading-relaxed">
                          {answer.userResponse}
                        </p>
                      </div>

                      {/* Evaluation Reasoning */}
                      <div>
                        <p className="font-semibold text-[#1C1917] uppercase text-xs tracking-wider font-heading">Evaluation:</p>
                        <p className="text-[#57534E] mt-2 text-sm leading-relaxed">
                          {answer.evaluation?.reasoning || 'No detailed reasoning available.'}
                        </p>
                        {answer.evaluation?.feedback && (
                          <p className="text-[#A8A29E] text-xs mt-2">
                            Feedback: {answer.evaluation.feedback}
                          </p>
                        )}
                      </div>

                      {/* Speech Analysis Card */}
                      {answer.speechAnalysis?.metrics && answer.speechAnalysis?.comments && (
                        <div className="pt-4 border-t border-[rgba(181,155,122,0.12)]">
                          <p className="font-semibold text-[#1C1917] uppercase text-xs tracking-wider font-heading mb-4">
                            Speech Analysis & Delivery Feedback:
                          </p>
                          <SpeechAnalysisCard
                            metrics={answer.speechAnalysis.metrics}
                            comments={answer.speechAnalysis.comments}
                          />
                        </div>
                      )}

                      {/* Key Points Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {answer.evaluation?.strengthsObserved && (
                          <div className="space-y-2">
                            <p className="font-semibold text-[#22C55E] text-xs uppercase tracking-wider font-heading">
                              Strengths Observed:
                            </p>
                            <ul className="space-y-1 text-xs text-[#57534E]">
                              {answer.evaluation.strengthsObserved.map((s, sidx) => (
                                <li key={sidx} className="flex items-start gap-2">
                                  <span className="text-[#22C55E] mt-1">✓</span>
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {answer.evaluation?.missingKeyPoints && (
                          <div className="space-y-2">
                            <p className="font-semibold text-[#F59E0B] text-xs uppercase tracking-wider font-heading">
                              Missing Key Points:
                            </p>
                            <ul className="space-y-1 text-xs text-[#57534E]">
                              {answer.evaluation.missingKeyPoints.map((m, midx) => (
                                <li key={midx} className="flex items-start gap-2">
                                  <span className="text-[#F59E0B] mt-1">⚠</span>
                                  <span>{m}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Ideal Answer */}
                      {answer.evaluation?.sampleIdealAnswer && (
                        <div>
                          <p className="font-semibold text-[#1C1917] text-xs uppercase tracking-wider font-heading">
                            Sample Ideal Answer:
                          </p>
                          <p className="text-[#57534E] bg-white p-4 rounded-lg border border-[rgba(181,155,122,0.12)] mt-2 text-xs leading-relaxed">
                            {answer.evaluation.sampleIdealAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};


export default InterviewResultPage;
