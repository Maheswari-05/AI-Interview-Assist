import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext.js';
import { DashboardStats } from '../types/index.js';
import { ScoreChart } from '../components/ScoreChart.js';
import { StreakTracker } from '../components/StreakTracker.js';
import { Bot, FileText, Clock, Trophy, AlertTriangle, CheckCircle, ArrowRight, Plus } from 'lucide-react';

interface DashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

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
      <div className="py-24 text-center space-y-3 max-w-md mx-auto">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-medium text-slate-500">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 py-12 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto text-left min-h-screen" id="dashboard-page">
      
      {/* Welcome Header - Premium Glass Card with Animation */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 card-floating hover-lift"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917] font-heading">
              Welcome back, {user?.name || 'Alex'}
            </h1>
            <span className="px-3 py-1 rounded-lg glass-card text-[#57534E] border border-[rgba(181,155,122,0.25)] text-sm font-semibold font-heading">
              {user?.targetRole || 'Software Engineer'}
            </span>
          </div>
          <p className="text-sm sm:text-base text-[#57534E] max-w-xl">
            Track interview evaluations, recurring weak areas, and score progress over time.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            id="dash-launch-interview-btn"
            onClick={() => onNavigate('setup')}
            className="px-6 py-3 rounded-xl gradient-primary text-white font-semibold text-sm shadow-warm hover:shadow-warm-lg hover:scale-[1.02] transition-all flex items-center gap-2.5 cursor-pointer font-heading btn-magnetic"
          >
            <Plus className="w-5 h-5" />
            <span>New Session</span>
          </button>

          <button
            id="dash-upload-resume-btn"
            onClick={() => onNavigate('resume')}
            className="px-5 py-3 rounded-xl glass-panel hover:bg-white text-[#57534E] font-semibold text-sm border border-[rgba(181,155,122,0.25)] transition-all flex items-center gap-2.5 cursor-pointer shadow-warm-sm font-heading"
          >
            <FileText className="w-5 h-5 text-[#B6844F]" />
            <span>{stats.resumeUploaded ? 'Update Resume' : 'Upload Resume'}</span>
          </button>
        </div>
      </motion.div>

      {/* Top 4 Key Metric Cards - Varied Luxury Designs with Stagger Animation */}
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6"
      >
        
        {/* Card 0 - Streak Tracker (spans full or col) */}
        <motion.div 
          variants={fadeInUp}
          whileHover={{ y: -4, transition: { duration: 0.3 } }}
          className="lg:col-span-1 sm:col-span-2"
        >
          <StreakTracker userId={user?.id} />
        </motion.div>

        {/* Card 1 - Editorial Style */}
        <motion.div 
          variants={fadeInUp}
          whileHover={{ y: -4, transition: { duration: 0.3 } }}
          className="card-editorial space-y-3"
        >
          <div className="flex items-center justify-between text-[#57534E]">
            <span className="text-xs font-semibold uppercase tracking-wider font-heading">Practice Sessions</span>
            <Bot className="w-5 h-5 text-[#B6844F]" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-[#1C1917] font-num">{stats.totalInterviews}</span>
            <span className="text-sm text-[#22C55E] font-medium font-heading">Completed</span>
          </div>
        </motion.div>

        {/* Card 2 - Floating Style */}
        <motion.div 
          variants={fadeInUp}
          whileHover={{ y: -4, transition: { duration: 0.3 } }}
          className="card-floating space-y-3"
        >
          <div className="flex items-center justify-between text-[#57534E]">
            <span className="text-xs font-semibold uppercase tracking-wider font-heading">Average Score</span>
            <Trophy className="w-5 h-5 text-[#D97706]" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-[#1C1917] font-num">{stats.averageScore}</span>
            <span className="text-sm text-[#A8A29E]">/ 100</span>
          </div>
        </motion.div>

        {/* Card 3 - Minimal Style */}
        <motion.div 
          variants={fadeInUp}
          whileHover={{ y: -4, transition: { duration: 0.3 } }}
          className="card-minimal space-y-3"
        >
          <div className="flex items-center justify-between text-[#57534E]">
            <span className="text-xs font-semibold uppercase tracking-wider font-heading">Practice Time</span>
            <Clock className="w-5 h-5 text-[#B6844F]" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-[#1C1917] font-num">{stats.totalPracticeTimeMinutes}</span>
            <span className="text-sm text-[#A8A29E]">Minutes</span>
          </div>
        </motion.div>

        {/* Card 4 - Bordered Gradient Style */}
        <motion.div 
          variants={fadeInUp}
          whileHover={{ y: -4, transition: { duration: 0.3 } }}
          className="card-bordered-gradient space-y-3"
        >
          <div className="flex items-center justify-between text-[#57534E]">
            <span className="text-xs font-semibold uppercase tracking-wider font-heading">Resume Status</span>
            <FileText className="w-5 h-5 text-[#B6844F]" />
          </div>
          <div className="space-y-2">
            <span className={`text-lg font-bold font-heading ${stats.resumeUploaded ? 'text-[#22C55E]' : 'text-[#D97706]'}`}>
              {stats.resumeUploaded ? 'Parsed' : 'Not Uploaded'}
            </span>
            <p className="text-xs text-[#A8A29E] truncate">
              {stats.resumeFileName || 'Upload PDF to customize questions'}
            </p>
          </div>
        </motion.div>

      </motion.div>

      {/* Middle Section: Score Trend Chart & Weak/Strong Topics - Editorial Split with Animation */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        
        {/* Score Trend Chart (2 Columns) - Floating Card */}
        <div className="lg:col-span-2 card-floating space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[#1C1917] font-heading">Score Progression</h3>
              <p className="text-sm text-[#A8A29E] mt-1">Performance across mock sessions</p>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-sm font-semibold text-[#B6844F] hover:text-[#9D7345] flex items-center gap-2 cursor-pointer transition-colors font-heading"
            >
              <span>Full Analytics</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <ScoreChart data={stats.scoreTrend} />
        </div>

        {/* Weak & Strong Topics Sidebar (1 Column) - Editorial Card */}
        <div className="card-editorial space-y-8">
          
          {/* Weak Topics */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-[#DC2626] text-xs font-semibold uppercase tracking-wider font-heading">
              <AlertTriangle className="w-5 h-5" /> Recurring Weak Areas
            </div>
            <div className="space-y-3">
              {stats.weakTopics.map((item, idx) => (
                <div key={idx} className="glass-card p-3 rounded-xl border border-[rgba(181,155,122,0.18)] flex items-center justify-between text-sm">
                  <span className="text-[#1C1917] font-medium truncate max-w-[180px] font-heading">{item.topic}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20 text-xs font-mono font-semibold">
                    {item.frequency}x
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Strong Topics */}
          <div className="space-y-4 border-t border-[rgba(181,155,122,0.12)] pt-6">
            <div className="flex items-center gap-2.5 text-[#22C55E] text-xs font-semibold uppercase tracking-wider font-heading">
              <CheckCircle className="w-5 h-5" /> Technical Strengths
            </div>
            <div className="space-y-3">
              {stats.strongTopics.map((item, idx) => (
                <div key={idx} className="glass-card p-3 rounded-xl border border-[rgba(181,155,122,0.18)] flex items-center justify-between text-sm">
                  <span className="text-[#1C1917] font-medium truncate max-w-[180px] font-heading">{item.topic}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20 text-xs font-mono font-semibold">
                    {item.score}%
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </motion.div>

      {/* Recent Interviews Table - Premium Card */}
      <div className="card-floating space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-[#1C1917] font-heading">Recent Sessions</h3>
            <p className="text-sm text-[#A8A29E] mt-1">Review past evaluations and coaching feedback</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#57534E]">
            <thead className="glass-card text-[#57534E] uppercase text-xs font-semibold tracking-wider border-b border-[rgba(181,155,122,0.12)] font-heading">
              <tr>
                <th className="py-4 px-5">Role</th>
                <th className="py-4 px-5">Type</th>
                <th className="py-4 px-5">Date</th>
                <th className="py-4 px-5">Overall Score</th>
                <th className="py-4 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(181,155,122,0.08)]">
              {stats.recentInterviews.map((sess) => (
                <tr key={sess.id} className="hover:bg-[#B6844F]/5 transition-colors">
                  <td className="py-4 px-5 font-semibold text-[#1C1917] font-heading">{sess.jobRole}</td>
                  <td className="py-4 px-5">
                    <span className="px-3 py-1 rounded-lg glass-card text-[#57534E] border border-[rgba(181,155,122,0.18)] text-xs font-mono">
                      {sess.type}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-[#A8A29E]">{sess.date}</td>
                  <td className="py-4 px-5 font-num font-bold text-[#1C1917]">{sess.score} / 100</td>
                  <td className="py-4 px-5 text-right">
                    <button
                      id={`view-result-${sess.id}`}
                      onClick={() => onNavigate('result', { sessionId: sess.id })}
                      className="px-4 py-2 rounded-lg gradient-primary text-white hover:shadow-warm transition-all text-xs font-semibold cursor-pointer font-heading"
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
