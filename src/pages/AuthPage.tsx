import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.js';
import { Bot, Mail, Lock, User as UserIcon, Briefcase, ArrowRight, Sparkles, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

interface AuthPageProps {
  onNavigate: (page: string) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onNavigate }) => {
  const { login, signup, loginAsDemo, isLoading } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [targetRole, setTargetRole] = useState('Frontend Developer');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      await signup(email || 'candidate@vivai.ai', name || 'Candidate', targetRole);
    } else {
      await login(email || 'alex.dev@vivai.ai', password);
    }
    onNavigate('dashboard');
  };

  const handleDemo = () => {
    loginAsDemo();
    onNavigate('dashboard');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4" id="auth-page">
      <div className="w-full max-w-md card-floating space-y-7">
        
        {/* Top Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto text-white shadow-warm">
            <Brain className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1C1917] font-heading">
            {isRegister ? 'Create Your VIVAI Account' : 'Welcome Back to VIVAI'}
          </h1>
          <p className="text-sm text-[#57534E] max-w-sm mx-auto leading-relaxed">
            {isRegister
              ? 'Sign up to practice interviews, store feedback history, and track progress.'
              : 'Log in to access your interview practice studio and analytics dashboard.'}
          </p>
        </div>

        {/* Tab Switcher: Sign In vs Sign Up */}
        <div className="grid grid-cols-2 p-1.5 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] text-sm font-semibold text-[#57534E]">
          <button
            id="auth-tab-login"
            type="button"
            onClick={() => setIsRegister(false)}
            className={`py-3 rounded-lg transition-all font-heading ${
              !isRegister
                ? 'bg-white text-[#1C1917] shadow-warm-sm font-bold'
                : 'hover:text-[#1C1917]'
            }`}
          >
            Sign In
          </button>
          <button
            id="auth-tab-register"
            type="button"
            onClick={() => setIsRegister(true)}
            className={`py-3 rounded-lg transition-all font-heading ${
              isRegister
                ? 'bg-white text-[#1C1917] shadow-warm-sm font-bold'
                : 'hover:text-[#1C1917]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Quick Demo Shortcut */}
        <button
          id="auth-demo-shortcut-btn"
          type="button"
          onClick={handleDemo}
          className="w-full py-3 px-5 rounded-xl bg-[#B6844F]/10 hover:bg-[#B6844F]/15 border border-[#B6844F]/20 text-[#B6844F] font-semibold text-sm transition-all flex items-center justify-center gap-2.5 font-heading"
        >
          <span>Instant Demo Login (Alex Mercer)</span>
        </button>

        <div className="relative flex items-center justify-center my-3">
          <div className="border-t border-[rgba(181,155,122,0.18)] w-full"></div>
          <span className="bg-white px-4 text-xs text-[#A8A29E] font-bold uppercase tracking-wider">
            Or {isRegister ? 'Sign Up With Email' : 'Sign In With Email'}
          </span>
        </div>

        {/* Password Reset Notice Alert */}
        {showForgotNotice && (
          <div className="p-4 rounded-xl bg-[#D97706]/10 border border-[#D97706]/20 text-[#D97706] text-sm flex items-start gap-3 animate-fadeIn">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold font-heading">Reset Link Sent</p>
              <p className="text-xs text-[#D97706]/90 mt-1">If an account exists for this email, password reset instructions have been dispatched.</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <>
              <div className="space-y-2 text-left">
                <label className="text-sm font-semibold text-[#1C1917] font-heading">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-5 h-5 text-[#A8A29E] absolute left-4 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full pl-12 pr-4 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-sm font-semibold text-[#1C1917] font-heading">Target Role</label>
                <div className="relative">
                  <Briefcase className="w-5 h-5 text-[#A8A29E] absolute left-4 top-3" />
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] transition-all"
                  >
                    <option value="Frontend Developer">Frontend Developer</option>
                    <option value="Backend Developer">Backend Developer</option>
                    <option value="Full Stack Engineer">Full Stack Engineer</option>
                    <option value="Java Developer">Java Developer</option>
                    <option value="Python Developer">Python Developer</option>
                    <option value="MERN Developer">MERN Developer</option>
                    <option value="AI Engineer">AI Engineer</option>
                    <option value="DevOps Engineer">DevOps Engineer</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="space-y-2 text-left">
            <label className="text-sm font-semibold text-[#1C1917] font-heading">Email Address</label>
            <div className="relative">
              <Mail className="w-5 h-5 text-[#A8A29E] absolute left-4 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex.dev@vivai.ai"
                className="w-full pl-12 pr-4 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] transition-all"
              />
            </div>
          </div>

          <div className="space-y-2 text-left">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-[#1C1917] font-heading">Password</label>
              {!isRegister && (
                <button
                  id="auth-forgot-password-btn"
                  type="button"
                  onClick={() => setShowForgotNotice(true)}
                  className="text-xs font-medium text-[#B6844F] hover:text-[#9D7345] transition-colors"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-5 h-5 text-[#A8A29E] absolute left-4 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-12 py-3 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3 text-[#A8A29E] hover:text-[#57534E] transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox for Sign In */}
          {!isRegister && (
            <div className="flex items-center gap-2.5 pt-1">
              <input
                type="checkbox"
                id="remember-me-checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-[#B6844F] border-[rgba(181,155,122,0.25)] focus:ring-[#B6844F] cursor-pointer"
              />
              <label htmlFor="remember-me-checkbox" className="text-sm text-[#57534E] cursor-pointer font-medium">
                Remember me on this browser
              </label>
            </div>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl gradient-primary disabled:opacity-50 text-white font-semibold text-sm shadow-warm hover:shadow-warm-lg transition-all flex items-center justify-center gap-2.5 font-heading"
          >
            <span>{isRegister ? 'Create Account' : 'Sign In'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        {/* Switch Link */}
        <div className="text-center pt-3 border-t border-[rgba(181,155,122,0.12)]">
          <p className="text-sm text-[#57534E]">
            {isRegister ? 'Already registered?' : "Don't have an account yet?"}{' '}
            <button
              id="auth-toggle-mode-btn"
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setShowForgotNotice(false);
              }}
              className="text-[#B6844F] hover:text-[#9D7345] font-bold transition-colors font-heading"
            >
              {isRegister ? 'Sign In' : 'Create an Account'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};


