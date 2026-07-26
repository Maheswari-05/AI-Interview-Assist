import React, { useEffect, useState } from 'react';
import { Calendar, Eye, Download, TrendingUp, Award, Clock, RotateCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';

interface HistorySession {
  id: string;
  jobRole: string;
  difficulty: string;
  interviewType: string;
  overallScore: number | null;
  startedAt: string;
  completedAt: string | null;
  status: string;
  totalDurationSeconds?: number;
}

interface InterviewHistoryPageProps {
  onNavigate: (page: string, params?: any) => void;
}

/**
 * Interview History Page
 * Displays all past interview sessions with scores, dates, and replay options
 */
export const InterviewHistoryPage: React.FC<InterviewHistoryPageProps> = ({ onNavigate }) => {
  const { user, isAuthenticated } = useAuth();
  const [sessions, setSessions] = useState<HistorySession[]>([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    averageScore: 0,
    bestScore: 0,
    totalTimeHours: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'completed' | 'in_progress'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchHistorySessions();
    }
  }, [user, isAuthenticated]);

  const fetchHistorySessions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/sessions/${user?.id}`);
      const data = await response.json();

      if (data.sessions) {
        setSessions(data.sessions);

        // Calculate stats
        const completed = data.sessions.filter((s: HistorySession) => s.status === 'completed');
        const scores = completed
          .map((s: HistorySession) => s.overallScore || 0)
          .filter((score: number) => score > 0);

        const totalSeconds = completed.reduce((acc: number, s: HistorySession) => {
          return acc + (s.totalDurationSeconds || 0);
        }, 0);

        setStats({
          totalSessions: data.sessions.length,
          averageScore: scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b) / scores.length) : 0,
          bestScore: scores.length > 0 ? Math.max(...scores) : 0,
          totalTimeHours: Math.round(totalSeconds / 3600),
        });
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSessions = sessions.filter((session) => {
    if (filter === 'completed') return session.status === 'completed';
    if (filter === 'in_progress') return session.status === 'in_progress';
    return true;
  });

  const sortedSessions = [...filteredSessions].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime();
    } else {
      const scoreA = a.overallScore || 0;
      const scoreB = b.overallScore || 0;
      return scoreB - scoreA;
    }
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20';
      case 'Medium':
        return 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20';
      case 'Hard':
        return 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20';
      default:
        return 'bg-[#9333EA]/10 text-[#9333EA] border-[#9333EA]/20';
    }
  };

  const getStatusBadge = (status: string, score: number | null) => {
    if (status === 'completed') {
      return (
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#22C55E]"></div>
          <span className="text-xs font-semibold text-[#22C55E]">Completed</span>
        </div>
      );
    } else if (status === 'in_progress') {
      return (
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#3B82F6] animate-pulse"></div>
          <span className="text-xs font-semibold text-[#3B82F6]">In Progress</span>
        </div>
      );
    }
    return null;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-[#22C55E]';
    if (score >= 60) return 'text-[#F59E0B]';
    return 'text-[#DC2626]';
  };

  return (
    <div className="min-h-screen bg-[#F7EFE4] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-[#1C1917] font-heading">Interview History</h1>
          </div>
          <p className="text-[#A8A29E] text-lg">Review your past interview sessions and track progress</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Sessions */}
          <div className="bg-white rounded-2xl p-6 border border-[rgba(181,155,122,0.18)] shadow-warm-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#A8A29E] text-sm font-semibold mb-1">Total Sessions</p>
                <p className="text-4xl font-bold text-[#1C1917] font-heading">{stats.totalSessions}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#B6844F]/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-[#B6844F]" />
              </div>
            </div>
          </div>

          {/* Average Score */}
          <div className="bg-white rounded-2xl p-6 border border-[rgba(181,155,122,0.18)] shadow-warm-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#A8A29E] text-sm font-semibold mb-1">Average Score</p>
                <p className={`text-4xl font-bold font-heading ${getScoreColor(stats.averageScore)}`}>{stats.averageScore}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#9333EA]/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-[#9333EA]" />
              </div>
            </div>
          </div>

          {/* Best Score */}
          <div className="bg-white rounded-2xl p-6 border border-[rgba(181,155,122,0.18)] shadow-warm-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#A8A29E] text-sm font-semibold mb-1">Best Score</p>
                <p className={`text-4xl font-bold font-heading ${getScoreColor(stats.bestScore)}`}>{stats.bestScore}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center">
                <Award className="w-6 h-6 text-[#22C55E]" />
              </div>
            </div>
          </div>

          {/* Total Time */}
          <div className="bg-white rounded-2xl p-6 border border-[rgba(181,155,122,0.18)] shadow-warm-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[#A8A29E] text-sm font-semibold mb-1">Total Practice</p>
                <p className="text-4xl font-bold text-[#1C1917] font-heading">{stats.totalTimeHours}h</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#F59E0B]" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters & Sort */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filter === 'all'
                  ? 'gradient-primary text-white shadow-warm'
                  : 'glass-card text-[#57534E] hover:bg-white'
              }`}
            >
              All ({sessions.length})
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filter === 'completed'
                  ? 'gradient-primary text-white shadow-warm'
                  : 'glass-card text-[#57534E] hover:bg-white'
              }`}
            >
              Completed ({sessions.filter((s) => s.status === 'completed').length})
            </button>
            <button
              onClick={() => setFilter('in_progress')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filter === 'in_progress'
                  ? 'gradient-primary text-white shadow-warm'
                  : 'glass-card text-[#57534E] hover:bg-white'
              }`}
            >
              In Progress ({sessions.filter((s) => s.status === 'in_progress').length})
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('date')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                sortBy === 'date'
                  ? 'gradient-primary text-white shadow-warm'
                  : 'glass-card text-[#57534E] hover:bg-white'
              }`}
            >
              Latest
            </button>
            <button
              onClick={() => setSortBy('score')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                sortBy === 'score'
                  ? 'gradient-primary text-white shadow-warm'
                  : 'glass-card text-[#57534E] hover:bg-white'
              }`}
            >
              Highest Score
            </button>
          </div>
        </div>

        {/* Sessions List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#B6844F]/10 flex items-center justify-center mx-auto animate-pulse">
                <Clock className="w-6 h-6 text-[#B6844F]" />
              </div>
              <p className="text-[#A8A29E]">Loading your interview history...</p>
            </div>
          </div>
        ) : sortedSessions.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 border border-[rgba(181,155,122,0.18)] text-center space-y-4">
            <div className="w-16 h-16 rounded-xl bg-[#B6844F]/10 flex items-center justify-center mx-auto">
              <RotateCw className="w-8 h-8 text-[#B6844F]" />
            </div>
            <h3 className="text-xl font-bold text-[#1C1917] font-heading">No interviews yet</h3>
            <p className="text-[#A8A29E] max-w-md mx-auto">
              Start your first practice interview to see your progress here. Your completed sessions will be saved automatically.
            </p>
            <button
              onClick={() => onNavigate('setup')}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold shadow-warm hover:shadow-warm-lg transition-all"
            >
              Start Interview
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedSessions.map((session) => (
              <div
                key={session.id}
                className="bg-white rounded-xl border border-[rgba(181,155,122,0.18)] p-5 hover:shadow-warm-sm transition-all group"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Left Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-lg font-bold text-[#1C1917] font-heading">{session.jobRole}</h3>
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${getDifficultyColor(session.difficulty)}`}>
                        {session.difficulty}
                      </span>
                      <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#B6844F]/10 text-[#B6844F] border border-[#B6844F]/20">
                        {session.interviewType}
                      </span>
                    </div>
                    <p className="text-sm text-[#A8A29E]">{formatDate(session.startedAt)}</p>
                  </div>

                  {/* Center Status */}
                  <div className="flex items-center gap-4">
                    {getStatusBadge(session.status, session.overallScore)}
                    {session.status === 'completed' && session.overallScore !== null && (
                      <div className="text-center">
                        <p className="text-xs text-[#A8A29E] font-semibold uppercase tracking-wider mb-1">Score</p>
                        <p className={`text-2xl font-bold font-heading ${getScoreColor(session.overallScore)}`}>
                          {session.overallScore}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 w-full sm:w-auto">
                    {session.status === 'completed' && (
                      <>
                        <button
                          onClick={() => onNavigate('result', { sessionId: session.id })}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg glass-card text-[#57534E] font-semibold text-sm hover:bg-white transition-all group/btn"
                          title="View results"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View</span>
                        </button>
                        <button
                          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg glass-card text-[#57534E] font-semibold text-sm hover:bg-white transition-all group/btn"
                          title="Download PDF report"
                        >
                          <Download className="w-4 h-4" />
                          <span>Export</span>
                        </button>
                      </>
                    )}
                    {session.status === 'in_progress' && (
                      <button
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg glass-card text-[#3B82F6] font-semibold text-sm hover:bg-white transition-all"
                        title="Resume interview"
                      >
                        <RotateCw className="w-4 h-4" />
                        <span>Resume</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewHistoryPage;
