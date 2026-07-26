import React, { useState } from 'react';
import { FileText, BarChart3, LayoutDashboard, Mic, Sparkles, LogOut, Menu, X, ArrowRight, Bot, History } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.js';
import { ConfirmDialog } from './ConfirmDialog.js';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { user, settings, updateSettings, logout, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const isLanding = currentPage === 'landing';

  const appNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'resume', label: 'Resume', icon: FileText },
    { id: 'setup', label: 'Practice', icon: Bot },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'history', label: 'History', icon: History },
  ];

  const handleLandingScroll = (elementId: string) => {
    if (!isLanding) {
      onNavigate('landing');
      setTimeout(() => {
        const el = document.getElementById(elementId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(elementId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className={`fixed top-0 left-1/2 -translate-x-1/2 z-50 transition-all ${
        isLanding 
          ? 'w-[calc(100%-2rem)] max-w-[800px] gradient-primary rounded-2xl border border-white/20 shadow-warm-xl backdrop-blur-2xl mt-4' 
          : 'w-full glass-panel border-b border-[rgba(181,155,122,0.18)] shadow-warm-sm'
      }`}>
        <div className={`px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between ${isLanding ? 'max-w-full' : 'max-w-[1280px] mx-auto'}`}>
          
          {/* Brand Logo - Elegant Wordmark Style */}
          <div 
            onClick={() => onNavigate('landing')} 
            className="flex items-center gap-3 cursor-pointer group"
            id="nav-brand"
            title="Go to Home"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-warm group-hover:scale-105 transition-transform relative ${
              isLanding ? 'bg-white/20 text-white border border-white/30' : 'gradient-primary text-white'
            }`}>
              <Bot className="w-5 h-5 relative z-10" />
              <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity ${
                isLanding ? 'bg-white/10' : 'bg-white/20'
              }`}></div>
            </div>
            <div className="flex flex-col">
              <span className={`font-heading font-bold text-xl tracking-tight transition-colors ${
                isLanding ? 'text-white group-hover:text-white/90' : 'text-[#1C1917] group-hover:text-[#B6844F]'
              }`}>VIVAI</span>
              <span className={`text-[9px] font-mono font-medium tracking-wider uppercase -mt-0.5 hidden sm:block transition-colors ${
                isLanding ? 'text-white/70 group-hover:text-white/60' : 'text-[#A8A29E] group-hover:text-[#B6844F]/70'
              }`}>Interview Studio</span>
            </div>
          </div>

          {/* Navigation Links */}
          {isLanding ? (
            <nav className="hidden md:flex items-center gap-10 text-sm font-medium">
              <button
                id="nav-link-features"
                onClick={() => handleLandingScroll('features')}
                className="text-white/90 hover:text-white transition-colors cursor-pointer relative py-1 font-heading"
              >
                Features
              </button>
              <button
                id="nav-link-how-it-works"
                onClick={() => handleLandingScroll('how-it-works')}
                className="text-white/90 hover:text-white transition-colors cursor-pointer relative py-1 font-heading"
              >
                How it Works
              </button>
              <button
                id="nav-link-about"
                onClick={() => handleLandingScroll('why-vivai')}
                className="text-white/90 hover:text-white transition-colors cursor-pointer relative py-1 font-heading"
              >
                About
              </button>
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-2 glass-card p-1.5 rounded-xl">
              {appNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id}`}
                    onClick={() => onNavigate(item.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer font-heading ${
                      isActive
                        ? 'bg-white text-[#B6844F] shadow-warm-sm'
                        : 'text-[#57534E] hover:text-[#1C1917] hover:bg-white/50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#B6844F]' : 'text-[#A8A29E]'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            
            {/* Voice Indicator Toggle */}
            {!isLanding && (
              <button
                id="nav-voice-toggle"
                onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
                className={`px-3.5 py-2 rounded-lg transition-all border text-sm font-semibold flex items-center gap-2 cursor-pointer font-heading ${
                  settings.voiceEnabled
                    ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30 shadow-warm-sm'
                    : 'glass-card text-[#A8A29E] hover:bg-white'
                }`}
                title={settings.voiceEnabled ? 'Voice Active' : 'Voice Muted'}
              >
                <Mic className="w-4 h-4" />
                <span className="hidden sm:inline text-xs font-num">{settings.voiceEnabled ? 'Active' : 'Muted'}</span>
              </button>
            )}

            {/* User Profile / Auth CTA */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-3 border-l border-[rgba(181,155,122,0.18)]">
                <button
                  id="nav-profile-btn"
                  onClick={() => onNavigate('profile')}
                  className={`flex items-center gap-2.5 p-2 rounded-xl transition-all cursor-pointer ${
                    currentPage === 'profile' ? 'glass-card shadow-warm-sm' : 'hover:bg-white/50'
                  }`}
                >
                  <img
                    src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt={user?.name}
                    className="w-9 h-9 rounded-lg border border-[rgba(181,155,122,0.25)] object-cover shadow-warm-sm"
                  />
                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-semibold text-[#1C1917] leading-none font-heading">{user?.name}</p>
                    <p className="text-xs text-[#A8A29E] leading-tight mt-1">{user?.targetRole || 'Software Engineer'}</p>
                  </div>
                </button>

                <button
                  id="nav-logout-btn"
                  onClick={() => setShowLogoutConfirm(true)}
                  className="p-2 rounded-lg text-[#A8A29E] hover:text-[#DC2626] hover:bg-[#DC2626]/10 transition-all cursor-pointer"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  id="nav-login-btn"
                  onClick={() => onNavigate('auth')}
                  className={`px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer font-heading ${
                    isLanding ? 'text-white/90 hover:text-white' : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Log In
                </button>
                <button
                  id="nav-get-started-btn"
                  onClick={() => onNavigate('setup')}
                  className={`px-6 py-2.5 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-warm font-heading ${
                    isLanding 
                      ? 'bg-white text-[#B6844F] hover:bg-white/95 hover:scale-[1.02]' 
                      : 'gradient-primary text-white hover:shadow-warm-lg hover:scale-[1.02]'
                  }`}
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg border border-[rgba(181,155,122,0.18)] text-[#57534E] hover:bg-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[rgba(181,155,122,0.18)] glass-elevated px-4 py-4 space-y-2">
            {isLanding ? (
              <div className="flex flex-col space-y-2">
                <button
                  onClick={() => {
                    handleLandingScroll('features');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-4 py-3 text-sm font-semibold text-[#57534E] hover:bg-[#B6844F]/10 hover:text-[#B6844F] rounded-xl transition-all font-heading"
                >
                  Features
                </button>
                <button
                  onClick={() => {
                    handleLandingScroll('how-it-works');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-4 py-3 text-sm font-semibold text-[#57534E] hover:bg-[#B6844F]/10 hover:text-[#B6844F] rounded-xl transition-all font-heading"
                >
                  How it Works
                </button>
                <button
                  onClick={() => {
                    handleLandingScroll('why-vivai');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-4 py-3 text-sm font-semibold text-[#57534E] hover:bg-[#B6844F]/10 hover:text-[#B6844F] rounded-xl transition-all font-heading"
                >
                  About
                </button>
                <div className="pt-2 border-t border-[rgba(181,155,122,0.18)] flex flex-col gap-2">
                  <button
                    onClick={() => {
                      onNavigate('auth');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center py-3 text-sm font-semibold text-[#57534E] glass-card hover:bg-white rounded-xl font-heading"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('auth');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center py-3 text-sm font-semibold text-white gradient-primary rounded-xl shadow-warm-sm font-heading"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            ) : (
              appNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all font-heading ${
                      isActive ? 'glass-card text-[#B6844F] shadow-warm-sm' : 'text-[#57534E] hover:bg-white/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </header>

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutConfirm}
        title="Log Out"
        message="Are you sure you want to log out? You can log back in anytime with your credentials."
        confirmText="Log Out"
        cancelText="Stay"
        isDangerous={true}
        onConfirm={() => {
          logout();
          setShowLogoutConfirm(false);
        }}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </>
  );
};
