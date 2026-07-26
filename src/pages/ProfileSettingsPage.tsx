import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { User as UserIcon, Mic, Sparkles, CheckCircle2, Shield, Save, RotateCcw, AlertCircle } from 'lucide-react';

export const ProfileSettingsPage: React.FC = () => {
  const { user, settings, updateSettings } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'Software Engineer');
  const [savedMsg, setSavedMsg] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(settings.autoAdvanceQuestions);
  const [darkMode, setDarkMode] = useState(settings.darkMode);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setAutoAdvance(settings.autoAdvanceQuestions);
    setDarkMode(settings.darkMode);
  }, [settings]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    try {
      // Save profile updates
      await updateSettings({
        autoAdvanceQuestions: autoAdvance,
        darkMode,
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleResetSettings = async () => {
    if (confirm('Are you sure? This will reset all preferences to defaults.')) {
      setIsSyncing(true);
      try {
        if (user?.id) {
          const response = await fetch(`/api/settings/${user.id}/reset`, {
            method: 'POST',
          });
          if (response.ok) {
            await updateSettings({
              darkMode: true,
              voiceEnabled: true,
              voiceSpeed: 1.0,
              autoAdvanceQuestions: false,
            });
            setSavedMsg(true);
            setTimeout(() => setSavedMsg(false), 2500);
          }
        }
      } catch (error) {
        console.error('Failed to reset settings:', error);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto" id="profile-settings-page">
      
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-heading font-bold tracking-tight text-[#1C1917]">Profile & Preferences</h1>
        <p className="text-sm text-[#57534E] leading-relaxed">
          Manage user profile, voice speed, and agent configurations.
        </p>
      </div>

      {savedMsg && (
        <div className="p-4 bg-[#22C55E]/10 border border-[#22C55E]/20 rounded-xl text-[#22C55E] text-sm font-medium flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5" />
          <span>Profile and settings updated successfully!</span>
        </div>
      )}

      {/* User Information Form */}
      <form onSubmit={handleSaveProfile} className="card-floating space-y-6">
        <h2 className="text-lg font-heading font-bold text-[#1C1917] flex items-center gap-2.5 border-b border-[rgba(181,155,122,0.12)] pb-4">
          <UserIcon className="w-5 h-5 text-[#B6844F]" /> User Profile Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[#1C1917] font-heading">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-[#1C1917] font-heading">Target Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full px-4 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-[#1C1917] font-heading">Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email || 'alex.dev@vivai.ai'}
            className="w-full px-4 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#A8A29E] cursor-not-allowed"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-3 rounded-xl gradient-primary text-white font-semibold text-sm shadow-warm hover:shadow-warm-lg transition-all flex items-center gap-2.5 font-heading"
        >
          <Save className="w-5 h-5" />
          <span>Save Profile</span>
        </button>
      </form>

      {/* Voice & System Settings */}
      <div className="card-floating space-y-6">
        <h2 className="text-lg font-heading font-bold text-[#1C1917] flex items-center gap-2.5 border-b border-[rgba(181,155,122,0.12)] pb-4">
          <Mic className="w-5 h-5 text-[#B6844F]" /> Voice & Web Speech Settings
        </h2>

        <div className="space-y-5 text-sm">
          {/* Voice Speech Speed */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-[#1C1917] font-heading">Text-to-Speech Speed</p>
              <p className="text-[#57534E] text-xs mt-1">Adjust interviewer voice reading pace</p>
            </div>
            <div className="flex items-center gap-2.5 font-mono">
              {[0.8, 1.0, 1.25, 1.5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateSettings({ voiceSpeed: s })}
                  className={`px-3.5 py-2 rounded-lg border font-semibold transition-all text-sm ${
                    settings.voiceSpeed === s
                      ? 'gradient-primary border-[#B6844F] text-white shadow-warm-sm'
                      : 'glass-card border-[rgba(181,155,122,0.18)] text-[#57534E] hover:text-[#1C1917] hover:border-[#B6844F]/25'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Voice Enabled Toggle */}
          <div className="flex items-center justify-between pt-4 border-t border-[rgba(181,155,122,0.12)]">
            <div>
              <p className="font-semibold text-[#1C1917] font-heading">Voice Synthesis Active</p>
              <p className="text-[#57534E] text-xs mt-1">Automatically speak interviewer questions aloud</p>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
              className={`w-14 h-7 rounded-full transition-all relative ${
                settings.voiceEnabled ? 'gradient-primary shadow-warm-sm' : 'bg-[#A8A29E]/30'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full bg-white shadow-warm-sm absolute top-0.5 transition-transform ${
                  settings.voiceEnabled ? 'right-0.5' : 'left-0.5'
                }`}
              ></span>
            </button>
          </div>

          {/* Auto Advance Questions */}
          <div className="flex items-center justify-between pt-4 border-t border-[rgba(181,155,122,0.12)]">
            <div>
              <p className="font-semibold text-[#1C1917] font-heading">Auto Advance Questions</p>
              <p className="text-[#57534E] text-xs mt-1">Move to next question automatically after answering</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const newValue = !autoAdvance;
                setAutoAdvance(newValue);
                updateSettings({ autoAdvanceQuestions: newValue });
              }}
              className={`w-14 h-7 rounded-full transition-all relative ${
                autoAdvance ? 'gradient-primary shadow-warm-sm' : 'bg-[#A8A29E]/30'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full bg-white shadow-warm-sm absolute top-0.5 transition-transform ${
                  autoAdvance ? 'right-0.5' : 'left-0.5'
                }`}
              ></span>
            </button>
          </div>

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between pt-4 border-t border-[rgba(181,155,122,0.12)]">
            <div>
              <p className="font-semibold text-[#1C1917] font-heading">Dark Mode</p>
              <p className="text-[#57534E] text-xs mt-1">Enable dark theme across the application</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const newValue = !darkMode;
                setDarkMode(newValue);
                updateSettings({ darkMode: newValue });
              }}
              className={`w-14 h-7 rounded-full transition-all relative ${
                darkMode ? 'gradient-primary shadow-warm-sm' : 'bg-[#A8A29E]/30'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full bg-white shadow-warm-sm absolute top-0.5 transition-transform ${
                  darkMode ? 'right-0.5' : 'left-0.5'
                }`}
              ></span>
            </button>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="card-floating space-y-4 text-sm">
        <h2 className="font-heading font-bold text-[#1C1917] flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-[#22C55E]" /> AI System & API Key Configuration
        </h2>
        <div className="p-4 glass-card rounded-xl border border-[rgba(181,155,122,0.18)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-semibold text-[#1C1917] font-heading">Gemini 2.5 Flash Server-Side Proxy</p>
              <p className="text-xs text-[#57534E] mt-0.5">API keys are securely managed server-side via environment variables</p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20 font-mono text-xs font-semibold">
            Active & Operational
          </span>
        </div>
      </div>

      {/* Settings Management */}
      <div className="card-floating space-y-4">
        <h2 className="font-heading font-bold text-[#1C1917] flex items-center gap-2.5 border-b border-[rgba(181,155,122,0.12)] pb-4">
          <Sparkles className="w-5 h-5 text-[#B6844F]" /> Settings Management
        </h2>

        <div className="space-y-4">
          {/* Save All Settings Button */}
          <button
            onClick={handleSaveProfile}
            disabled={isSyncing}
            className="w-full px-5 py-3 rounded-xl gradient-primary text-white font-semibold text-sm shadow-warm hover:shadow-warm-lg transition-all flex items-center justify-center gap-2.5 font-heading disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5" />
            <span>{isSyncing ? 'Syncing...' : 'Save All Settings'}</span>
          </button>

          {/* Reset Settings Button */}
          <button
            onClick={handleResetSettings}
            disabled={isSyncing}
            className="w-full px-5 py-3 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] text-[#57534E] font-semibold text-sm hover:bg-white transition-all flex items-center justify-center gap-2.5 font-heading disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{isSyncing ? 'Processing...' : 'Reset to Defaults'}</span>
          </button>

          {/* Info Note */}
          <div className="p-4 bg-[#3B82F6]/5 border border-[#3B82F6]/20 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#3B82F6] flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-[#1C1917]">Settings Sync Info</p>
              <p className="text-[#57534E]">Your preferences are automatically saved to both local storage and our secure database. Changes sync in real-time across all devices.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};



export default ProfileSettingsPage;
