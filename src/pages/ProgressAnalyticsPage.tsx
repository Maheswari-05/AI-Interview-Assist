import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { ScoreChart } from '../components/ScoreChart.js';
import { DashboardStats } from '../types/index.js';
import { BarChart3, Search, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';

interface ProgressAnalyticsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const ProgressAnalyticsPage: React.FC<ProgressAnalyticsPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/dashboard?userId=${user?.id || 'usr_demo123'}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.stats) setStats(data.stats);
      })
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (loading || !stats) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-10 h-10 border-3 border-[#B6844F] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-sm font-medium text-[#57534E]">Loading progress analytics...</p>
      </div>
    );
  }

  const filteredHistory = stats.recentInterviews.filter((h) =>
    h.jobRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto" id="progress-analytics-page">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B6844F]/10 border border-[#B6844F]/20 text-[#B6844F] text-sm font-medium">
          <BarChart3 className="w-4 h-4" /> Longitudinal Progress Tracker
        </div>
        <h1 className="text-4xl font-heading font-bold tracking-tight text-[#1C1917]">Interview Performance & Analytics</h1>
        <p className="text-sm text-[#57534E] leading-relaxed">
          Track historical progress, identify recurring technical weaknesses, and search past session reports.
        </p>
      </div>

      {/* Score Trend Card */}
      <div className="card-floating space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-heading font-bold text-[#1C1917]">Score Performance Curve</h2>
            <p className="text-sm text-[#57534E] mt-1">Score evolution across target roles</p>
          </div>
          <div className="flex items-center gap-2 font-mono text-sm">
            <span className="text-[#1C1917] font-semibold">Average: {stats.averageScore} / 100</span>
          </div>
        </div>

        <ScoreChart data={stats.scoreTrend} />
      </div>

      {/* 2-Column: Weak vs Strong Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="card-floating space-y-5">
          <h3 className="text-sm font-semibold text-[#DC2626] flex items-center gap-2 uppercase tracking-wider font-heading">
            <AlertTriangle className="w-5 h-5" /> Recurring Weakness Analysis
          </h3>
          <div className="space-y-3">
            {stats.weakTopics.map((w, idx) => (
              <div key={idx} className="glass-card p-4 rounded-xl border border-[rgba(181,155,122,0.18)] flex items-center justify-between text-sm">
                <span className="text-[#1C1917] font-medium">{w.topic}</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20 text-xs font-mono">
                  Flagged {w.frequency}x
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-floating space-y-5">
          <h3 className="text-sm font-semibold text-[#22C55E] flex items-center gap-2 uppercase tracking-wider font-heading">
            <CheckCircle2 className="w-5 h-5" /> Demonstrated Technical Strengths
          </h3>
          <div className="space-y-3">
            {stats.strongTopics.map((s, idx) => (
              <div key={idx} className="glass-card p-4 rounded-xl border border-[rgba(181,155,122,0.18)] flex items-center justify-between text-sm">
                <span className="text-[#1C1917] font-medium">{s.topic}</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20 text-xs font-mono font-semibold">
                  {s.score}% Mastery
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Search Past Sessions */}
      <div className="card-floating space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <h3 className="text-lg font-heading font-bold text-[#1C1917]">Past Interview Sessions Search</h3>

          <div className="relative w-full sm:w-80">
            <Search className="w-5 h-5 text-[#A8A29E] absolute left-4 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by role or type..."
              className="w-full pl-12 pr-4 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] transition-all"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredHistory.map((sess) => (
            <div key={sess.id} className="glass-card p-5 rounded-xl border border-[rgba(181,155,122,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-[#1C1917] text-base font-heading">{sess.jobRole}</span>
                  <span className="px-3 py-1 rounded-lg glass-card text-[#B6844F] border border-[#B6844F]/20 text-xs font-mono">
                    {sess.type}
                  </span>
                </div>
                <p className="text-xs text-[#57534E] mt-2">
                  Completed on {sess.date} • {sess.questionsCount} Questions Answered
                </p>
              </div>

              <div className="flex items-center gap-5">
                <span className="font-mono font-bold text-[#1C1917] text-lg font-num">{sess.score} / 100</span>
                <button
                  id={`analytics-view-report-${sess.id}`}
                  onClick={() => onNavigate('result', { sessionId: sess.id })}
                  className="px-4 py-2.5 rounded-xl gradient-primary text-white font-medium text-sm shadow-warm hover:shadow-warm-lg transition-all flex items-center gap-2 font-heading"
                >
                  <span>Report</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};



export default ProgressAnalyticsPage;
