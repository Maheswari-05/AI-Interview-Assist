import React, { useEffect, useState } from 'react';
import { Flame, Award, Zap, Calendar } from 'lucide-react';

interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastSessionDate: string | null;
  totalSessions: number;
  streakInDanger: boolean; // Less than 24 hours since last session
}

interface StreakTrackerProps {
  userId?: string;
  onLoadComplete?: (streak: StreakData) => void;
}

/**
 * Streak Tracker Component
 * Displays user's practice streak with animations and streak rewards
 */
export const StreakTracker: React.FC<StreakTrackerProps> = ({ userId, onLoadComplete }) => {
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    bestStreak: 0,
    lastSessionDate: null,
    totalSessions: 0,
    streakInDanger: false,
  });
  const [loading, setLoading] = useState(true);
  const [showRewardNotification, setShowRewardNotification] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const fetchStreakData = async () => {
      try {
        const response = await fetch(`/api/sessions/stats/${userId}`);
        const data = await response.json();

        if (data.stats) {
          const stats = data.stats;
          const lastDate = stats.lastSessionDate ? new Date(stats.lastSessionDate) : null;
          const now = new Date();

          // Check if streak is in danger (no session in last 24 hours)
          let streakInDanger = false;
          if (lastDate) {
            const hoursAgo = (now.getTime() - lastDate.getTime()) / (1000 * 60 * 60);
            streakInDanger = hoursAgo > 24;
          }

          const streakData: StreakData = {
            currentStreak: stats.currentStreak || 0,
            bestStreak: stats.bestScore || 0, // Using bestScore as best streak for now
            lastSessionDate: stats.lastSessionDate,
            totalSessions: stats.totalSessions || 0,
            streakInDanger,
          };

          setStreak(streakData);
          onLoadComplete?.(streakData);

          // Show reward notification for streaks >= 3
          if (streakData.currentStreak >= 3 && streakData.currentStreak % 5 === 0) {
            setShowRewardNotification(true);
            setTimeout(() => setShowRewardNotification(false), 4000);
          }
        }
      } catch (error) {
        console.error('Failed to fetch streak data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStreakData();
  }, [userId, onLoadComplete]);

  const getStreakMessage = (currentStreak: number): string => {
    if (currentStreak === 0) return "Start your streak today!";
    if (currentStreak === 1) return "Great start! Keep it going.";
    if (currentStreak < 5) return `${currentStreak} days strong! 💪`;
    if (currentStreak < 10) return `${currentStreak} days on fire! 🔥`;
    if (currentStreak < 30) return `${currentStreak} days unstoppable! ⚡`;
    return `${currentStreak} days legendary! 👑`;
  };

  const getStreakColor = (currentStreak: number, streakInDanger: boolean): string => {
    if (streakInDanger) return 'text-[#DC2626]';
    if (currentStreak === 0) return 'text-[#A8A29E]';
    if (currentStreak < 5) return 'text-[#3B82F6]';
    if (currentStreak < 10) return 'text-[#F59E0B]';
    return 'text-[#B6844F]';
  };

  const getStreakBgColor = (currentStreak: number, streakInDanger: boolean): string => {
    if (streakInDanger) return 'bg-[#DC2626]/5 border-[#DC2626]/20';
    if (currentStreak === 0) return 'bg-[#F7EFE4] border-[rgba(181,155,122,0.18)]';
    if (currentStreak < 5) return 'bg-[#3B82F6]/5 border-[#3B82F6]/20';
    if (currentStreak < 10) return 'bg-[#F59E0B]/5 border-[#F59E0B]/20';
    return 'bg-[#B6844F]/5 border-[#B6844F]/20';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-[rgba(181,155,122,0.18)] shadow-warm-sm">
        <div className="flex items-center justify-center h-32">
          <div className="w-6 h-6 border-2 border-[#B6844F]/30 border-t-[#B6844F] rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Streak Card */}
      <div className={`rounded-2xl p-6 border shadow-warm-sm transition-all ${getStreakBgColor(streak.currentStreak, streak.streakInDanger)}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {streak.streakInDanger ? (
              <AlertIcon className="w-6 h-6 text-[#DC2626]" />
            ) : streak.currentStreak >= 10 ? (
              <Flame className="w-6 h-6 text-[#F59E0B] animate-bounce" />
            ) : (
              <Calendar className="w-6 h-6 text-[#B6844F]" />
            )}
            <h3 className="text-sm font-semibold text-[#57534E] uppercase tracking-wider font-heading">
              Practice Streak
            </h3>
          </div>
          <span className="text-xs px-3 py-1 rounded-lg bg-white/40 text-[#57534E] font-semibold font-heading">
            {streak.streakInDanger ? '⚠️ In Danger' : '✓ Active'}
          </span>
        </div>

        <div className="flex items-baseline gap-4 mb-3">
          <span className={`text-5xl font-bold font-num ${getStreakColor(streak.currentStreak, streak.streakInDanger)}`}>
            {streak.currentStreak}
          </span>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#1C1917] font-heading">Days</p>
            <p className="text-xs text-[#A8A29E]">{getStreakMessage(streak.currentStreak)}</p>
          </div>
        </div>

        {streak.streakInDanger && (
          <div className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/20 mt-3">
            <p className="text-xs text-[#DC2626] font-semibold">
              Complete an interview today to maintain your streak!
            </p>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Best Streak */}
        <div className="bg-white rounded-xl p-4 border border-[rgba(181,155,122,0.18)] shadow-warm-sm">
          <div className="flex items-center gap-2 text-[#57534E] mb-2">
            <Award className="w-4 h-4 text-[#B6844F]" />
            <span className="text-xs font-semibold uppercase tracking-wider font-heading">Best Streak</span>
          </div>
          <p className="text-3xl font-bold text-[#1C1917] font-num">{streak.bestStreak}</p>
          <p className="text-xs text-[#A8A29E] mt-1">days</p>
        </div>

        {/* Total Sessions */}
        <div className="bg-white rounded-xl p-4 border border-[rgba(181,155,122,0.18)] shadow-warm-sm">
          <div className="flex items-center gap-2 text-[#57534E] mb-2">
            <Zap className="w-4 h-4 text-[#B6844F]" />
            <span className="text-xs font-semibold uppercase tracking-wider font-heading">Total</span>
          </div>
          <p className="text-3xl font-bold text-[#1C1917] font-num">{streak.totalSessions}</p>
          <p className="text-xs text-[#A8A29E] mt-1">sessions</p>
        </div>
      </div>

      {/* Streak Milestones */}
      <div className="bg-white rounded-xl p-4 border border-[rgba(181,155,122,0.18)] shadow-warm-sm space-y-3">
        <p className="text-xs font-semibold text-[#57534E] uppercase tracking-wider font-heading">Milestones Unlocked</p>
        <div className="flex flex-wrap gap-2">
          {streak.currentStreak >= 3 && (
            <span className="px-3 py-1.5 rounded-lg bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20 text-xs font-semibold font-heading">
              🔵 3-Day Streak
            </span>
          )}
          {streak.currentStreak >= 7 && (
            <span className="px-3 py-1.5 rounded-lg bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20 text-xs font-semibold font-heading">
              🟠 Week Warrior
            </span>
          )}
          {streak.currentStreak >= 14 && (
            <span className="px-3 py-1.5 rounded-lg bg-[#B6844F]/10 text-[#B6844F] border border-[#B6844F]/20 text-xs font-semibold font-heading">
              🟤 Fortnight Master
            </span>
          )}
          {streak.currentStreak >= 30 && (
            <span className="px-3 py-1.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20 text-xs font-semibold font-heading">
              🟢 Month Legend
            </span>
          )}
          {streak.currentStreak === 0 && (
            <span className="px-3 py-1.5 rounded-lg bg-[#A8A29E]/10 text-[#A8A29E] border border-[#A8A29E]/20 text-xs font-semibold font-heading">
              ⚪ Start Your Journey
            </span>
          )}
        </div>
      </div>

      {/* Reward Notification */}
      {showRewardNotification && (
        <div className="animate-pulse p-4 rounded-xl bg-gradient-to-r from-[#B6844F] to-[#9D7345] text-white text-center space-y-2">
          <p className="text-sm font-bold font-heading">🎉 Streak Milestone Reached!</p>
          <p className="text-xs opacity-90">Keep practicing to unlock more achievements</p>
        </div>
      )}
    </div>
  );
};

// Alert Icon Component
const AlertIcon = ({ className }: { className: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

export default StreakTracker;
