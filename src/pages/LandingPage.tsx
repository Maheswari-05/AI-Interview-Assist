import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  Mic,
  BarChart3,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Star,
  Volume2,
  Activity,
  Sliders,
  Compass,
  Zap,
  Check,
  ShieldCheck,
  Clock,
  Briefcase,
  Layers,
  Bot,
  Brain,
  MessageSquare,
  ChevronRight,
  Target,
  Terminal,
  Cpu
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [activePreviewTab, setActivePreviewTab] = useState<'studio' | 'report' | 'analytics'>('studio');
  const [hasAnimated, setHasAnimated] = useState(false);

  // Counter animation hook
  const useCounter = (end: number, duration: number = 2000, suffix: string = '') => {
    const [count, setCount] = React.useState(0);
    
    React.useEffect(() => {
      if (!hasAnimated) return;
      
      let startTime: number | null = null;
      const animate = (currentTime: number) => {
        if (startTime === null) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        
        setCount(Math.floor(progress * end));
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
    }, [end, duration, hasAnimated]);
    
    return count + suffix;
  };

  // Intersection Observer for stats animation
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
          }
        });
      },
      { threshold: 0.3 }
    );

    const statsSection = document.getElementById('stats-section');
    if (statsSection) {
      observer.observe(statsSection);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  // Motion variants for smooth luxury animations
  const fadeInUp = {
    hidden: { opacity: 0, y: 32 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.6, 
        ease: [0.16, 1, 0.3, 1] 
      } 
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1
      }
    }
  };

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      transition: { 
        duration: 0.5, 
        ease: [0.16, 1, 0.3, 1] 
      } 
    }
  };

  const slideInLeft = {
    hidden: { opacity: 0, x: -40 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { 
        duration: 0.6, 
        ease: [0.16, 1, 0.3, 1] 
      } 
    }
  };

  const slideInRight = {
    hidden: { opacity: 0, x: 40 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { 
        duration: 0.6, 
        ease: [0.16, 1, 0.3, 1] 
      } 
    }
  };

  return (
    <div className="min-h-screen bg-[#F7EFE4] text-[#1C1917] font-sans relative overflow-hidden">
      
      {/* BACKGROUND AMBIENT GLOW BLOBS - Warm Layered Gradients */}
      <div className="bg-ambient-blobs pointer-events-none">
        <div className="blob-champagne" />
        <div className="blob-beige" />
        <div className="blob-ivory" />
        <div className="blob-sand" />
      </div>

      {/* HERO SECTION - Premium Editorial Layout */}
      <section className="relative pt-24 sm:pt-32 pb-24 sm:pb-40 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">
          
          {/* Hero Left Text & CTAs */}
          <motion.div 
            className="lg:col-span-6 space-y-10 text-left"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {/* Pill Badge */}
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass-panel border border-[rgba(181,155,122,0.25)] text-[#B6844F] text-sm font-semibold shadow-warm-sm">
              <span className="font-heading font-medium tracking-tight">Resume-Grounded Interview Intelligence</span>
            </motion.div>

            {/* Display Headline - 56px Bold */}
            <motion.h1 
              variants={fadeInUp} 
              className="text-5xl sm:text-6xl lg:text-[64px] font-heading font-bold text-[#1C1917] tracking-tight leading-[1.05]"
            >
              Master technical interviews with{' '}
              <span className="text-gradient-primary">your actual work history</span>.
            </motion.h1>

            <motion.p 
              variants={fadeInUp} 
              className="text-[#57534E] text-lg sm:text-xl leading-relaxed max-w-xl font-normal"
            >
              Upload your resume, select your target role, and step into hyper-realistic practice sessions. Get real-time voice feedback, 6-pillar evaluations, and personalized coaching.
            </motion.p>

            {/* Action Buttons - Tactile Depth */}
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                id="hero-primary-cta"
                onClick={() => onNavigate('setup')}
                className="px-8 py-4 rounded-xl gradient-primary text-white font-semibold text-base shadow-warm hover:shadow-warm-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group cursor-pointer font-heading"
              >
                <span>Launch Mock Interview</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                id="hero-secondary-cta"
                onClick={() => onNavigate('resume')}
                className="px-7 py-4 rounded-xl glass-panel hover:bg-white/90 text-[#1C1917] font-semibold text-base border border-[rgba(181,155,122,0.25)] shadow-warm-sm hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer font-heading"
              >
                <FileText className="w-5 h-5 text-[#B6844F]" />
                <span>Upload Resume First</span>
              </button>
            </motion.div>

            {/* Proof Points */}
            <motion.div variants={fadeInUp} className="pt-3 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#57534E] font-medium">
              <span className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#22C55E]" /> No signup required
              </span>
              <span className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#22C55E]" /> Voice Mode Active
              </span>
              <span className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#22C55E]" /> Instant Reports
              </span>
            </motion.div>
          </motion.div>

          {/* Hero Right: Floating Premium Browser Preview */}
          <motion.div 
            className="lg:col-span-6 relative"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Subtle Warm Halo */}
            <div className="absolute -inset-4 bg-gradient-to-r from-[#CFA56A]/15 via-[#EAD8C0]/20 to-[#B88A55]/15 rounded-3xl blur-3xl opacity-60 pointer-events-none" />

            <div className="relative rounded-2xl glass-elevated border border-white/90 shadow-warm-xl overflow-hidden text-left">
              
              {/* Window Bar */}
              <div className="bg-[#1C1917] backdrop-blur-md text-white px-5 py-3.5 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 mr-2">
                    <span className="w-3 h-3 rounded-full bg-[#DC2626]/80" />
                    <span className="w-3 h-3 rounded-full bg-[#D97706]/80" />
                    <span className="w-3 h-3 rounded-full bg-[#22C55E]/80" />
                  </div>
                  <span className="text-xs font-mono text-[#A8A29E] glass-dark px-4 py-1.5 rounded-lg border border-[#57534E]/60 flex items-center gap-2">
                    <Bot className="w-3.5 h-3.5 text-[#B6844F]" /> vivai.ai/session/senior-frontend
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#22C55E]/15 text-[#22C55E] text-[11px] font-mono font-medium border border-[#22C55E]/30 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-ping" />
                    Live Interview
                  </span>
                </div>
              </div>

              {/* Window Interior Content */}
              <div className="p-7 space-y-5 bg-white/40">
                
                {/* Interviewer Question Card */}
                <div className="glass-card rounded-xl p-5 shadow-warm-sm space-y-3 border border-white/90">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg gradient-primary text-white flex items-center justify-center font-bold text-sm shadow-warm-sm">
                        Q
                      </div>
                      <div>
                        <p className="text-sm font-heading font-bold text-[#1C1917]">System Design & State Management</p>
                        <p className="text-xs text-[#B6844F] font-mono mt-0.5">Grounded in Resume: Acme High-Traffic App</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#A8A29E] font-mono bg-[#F7EFE4] px-2.5 py-1 rounded-lg border border-[rgba(181,155,122,0.18)]">Senior Level</span>
                  </div>

                  <p className="text-sm text-[#1C1917] font-normal leading-relaxed bg-white/90 p-4 rounded-xl border border-[rgba(181,155,122,0.12)] shadow-warm-sm">
                    &ldquo;In your resume, you noted optimizing component re-renders for a high-throughput dashboard. How did you structure your state store and selector subscriptions to maintain 60 FPS during heavy WebSocket bursts?&rdquo;
                  </p>
                </div>

                {/* Candidate Live Response Card */}
                <div className="glass-card rounded-xl p-5 shadow-warm-sm space-y-3 border border-white/90">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#1C1917] text-white flex items-center justify-center text-sm font-bold shadow-warm-sm">
                        A
                      </div>
                      <span className="text-sm font-heading font-bold text-[#1C1917]">Your Live Response</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#22C55E] font-mono font-medium bg-[#22C55E]/10 px-3 py-1.5 rounded-lg border border-[#22C55E]/20">
                      <Mic className="w-4 h-4 animate-pulse" />
                      <span>Recording Active</span>
                    </div>
                  </div>

                  <p className="text-sm text-[#57534E] leading-relaxed bg-white/90 p-4 rounded-xl border border-[rgba(181,155,122,0.12)] italic">
                    &ldquo;I decoupled state into atomic Zustand slices, applied shallow equality selectors to isolate row updates, and batched WebSocket events into 16ms animation frames...&rdquo;
                  </p>
                </div>

                {/* Floating Metric Badge */}
                <div className="flex items-center justify-between p-4 rounded-xl glass-card border border-white/90 text-sm shadow-warm-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[#57534E] font-semibold font-heading">STAR Method Alignment</span>
                  </div>
                  <span className="font-num font-bold text-[#22C55E] text-base">88/100</span>
                </div>

              </div>
            </div>
          </motion.div>

        </div>
      </section>


      {/* STATS STRIP - Editorial Horizontal Layout with Counter Animation */}
      <section id="stats-section" className="py-16 border-y border-[rgba(181,155,122,0.18)] glass-panel relative z-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-left">
            
            <motion.div 
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={hasAnimated ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <p className="text-5xl font-bold text-[#1C1917] tracking-tight font-num">
                {useCounter(10, 2000, 'K+')}
              </p>
              <p className="text-sm font-heading font-semibold text-[#1C1917]">Mock Sessions Completed</p>
              <p className="text-xs text-[#A8A29E]">Across 120+ specialized tech roles</p>
            </motion.div>

            <motion.div 
              className="space-y-2 lg:pl-8 lg:border-l border-[rgba(181,155,122,0.18)]"
              initial={{ opacity: 0, y: 20 }}
              animate={hasAnimated ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <p className="text-5xl font-bold text-[#1C1917] tracking-tight font-num">
                {useCounter(38, 2000, '%')}
              </p>
              <p className="text-sm font-heading font-semibold text-[#1C1917]">Confidence Increase</p>
              <p className="text-xs text-[#A8A29E]">Measured across multi-session practice</p>
            </motion.div>

            <motion.div 
              className="space-y-2 lg:pl-8 lg:border-l border-[rgba(181,155,122,0.18)]"
              initial={{ opacity: 0, y: 20 }}
              animate={hasAnimated ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <p className="text-5xl font-bold text-[#1C1917] tracking-tight font-num">
                {useCounter(6, 2000, '')}
              </p>
              <p className="text-sm font-heading font-semibold text-[#1C1917]">Competency Pillars</p>
              <p className="text-xs text-[#A8A29E]">Technical depth, STAR & communication</p>
            </motion.div>

            <motion.div 
              className="space-y-2 lg:pl-8 lg:border-l border-[rgba(181,155,122,0.18)]"
              initial={{ opacity: 0, y: 20 }}
              animate={hasAnimated ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <p className="text-5xl font-bold text-[#1C1917] tracking-tight font-num">
                {useCounter(100, 2000, '%')}
              </p>
              <p className="text-sm font-heading font-semibold text-[#1C1917]">Resume Grounded</p>
              <p className="text-xs text-[#A8A29E]">Zero canned generic questions</p>
            </motion.div>

          </div>
        </div>
      </section>


      {/* HOW IT WORKS - Varied Timeline Cards */}
      <section id="how-it-works" className="spacing-section px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto space-y-16 relative z-10">
        <div className="text-left max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B6844F]/10 border border-[#B6844F]/20 text-[#B6844F] text-sm font-semibold">
            <Clock className="w-4 h-4" />
            <span className="font-heading">Four-Step Journey</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-heading font-bold text-[#1C1917] tracking-tight">
            How VIVAI Transforms Your Preparation
          </h2>
          <p className="text-[#57534E] text-lg leading-relaxed">
            From parsing your resume work history to delivering actionable 6-pillar score breakdowns.
          </p>
        </div>

        {/* Timeline Cards - Varied Designs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1 - Editorial Style */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="card-editorial space-y-5 text-left flex flex-col justify-between glass-card-hover"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-xl gradient-primary text-white font-num font-bold text-base flex items-center justify-center shadow-warm">
                  01
                </span>
                <span className="text-xs font-mono text-[#B6844F] font-semibold bg-[#B6844F]/10 px-3 py-1 rounded-lg border border-[#B6844F]/20">Step 1</span>
              </div>
              <h3 className="text-xl font-heading font-semibold text-[#1C1917]">Upload Resume</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Parse your PDF or plain text resume to extract key engineering projects, framework usage, and domain achievements.
              </p>
            </div>
            <div className="pt-4 border-t border-[rgba(181,155,122,0.12)] text-xs font-mono text-[#A8A29E] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#B6844F]" /> PDF & Text Supported
            </div>
          </motion.div>

          {/* Card 2 - Minimal Style */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="card-minimal space-y-5 text-left flex flex-col justify-between glass-card-hover"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-xl gradient-primary text-white font-num font-bold text-base flex items-center justify-center shadow-warm">
                  02
                </span>
                <span className="text-xs font-mono text-[#A8A29E] bg-[#F7EFE4] px-3 py-1 rounded-lg">Step 2</span>
              </div>
              <h3 className="text-xl font-heading font-semibold text-[#1C1917]">Configure Target Role</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Choose position level (Junior to Lead) and primary technical focus area (System Architecture, Frontend, Behavioral).
              </p>
            </div>
            <div className="pt-4 border-t border-[rgba(181,155,122,0.12)] text-xs font-mono text-[#A8A29E] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#B6844F]" /> Tailored Difficulty
            </div>
          </motion.div>

          {/* Card 3 - Floating Style with Accent */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="card-floating border-[#B6844F]/25 shadow-warm space-y-5 text-left flex flex-col justify-between relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#B6844F]/10 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-xl gradient-secondary text-white font-num font-bold text-base flex items-center justify-center shadow-warm">
                  03
                </span>
                <span className="text-xs font-mono text-[#B6844F] bg-[#B6844F]/10 font-bold px-3 py-1 rounded-lg">Active</span>
              </div>
              <h3 className="text-xl font-heading font-semibold text-[#1C1917]">Interactive Interview</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Engage in realistic voice or typed dialogue with dynamic follow-up questions adaptively probing your technical claims.
              </p>
            </div>
            <div className="pt-4 border-t border-[rgba(181,155,122,0.18)] text-xs font-mono text-[#B6844F] flex items-center gap-2 font-semibold relative z-10">
              <Mic className="w-4 h-4" /> Speech Recognition
            </div>
          </motion.div>

          {/* Card 4 - White Card Style (uniform with others) */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-white border border-[rgba(181,155,122,0.18)] rounded-xl p-8 shadow-warm space-y-5 text-left flex flex-col justify-between hover:shadow-warm-lg transition-all"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-xl gradient-primary text-white font-num font-bold text-base flex items-center justify-center shadow-warm">
                  04
                </span>
                <span className="text-xs font-mono text-[#B6844F] bg-[#B6844F]/10 px-3 py-1 rounded-lg border border-[#B6844F]/20">Evaluation</span>
              </div>
              <h3 className="text-xl font-heading font-semibold text-[#1C1917]">6-Pillar Score Report</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Receive instant competency breakdowns, STAR framework completeness metrics, and concrete action steps.
              </p>
            </div>
            <div className="pt-4 border-t border-[rgba(181,155,122,0.12)] text-xs font-mono text-[#B6844F] flex items-center gap-2 font-semibold">
              Detailed Benchmark
            </div>
          </motion.div>

        </div>
      </section>


      {/* FEATURES (Bento Grid Layout) - Warm Premium Design */}
      <section id="features" className="spacing-section px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto space-y-16 relative z-10">
        <div className="text-left max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B6844F]/10 border border-[#B6844F]/20 text-[#B6844F] text-sm font-semibold">
            <Zap className="w-4 h-4" />
            <span className="font-heading">Built for Modern Tech Loops</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-heading font-bold text-[#1C1917] tracking-tight">
            Engineered like a top tech company interview
          </h2>
          <p className="text-[#57534E] text-lg leading-relaxed">
            Eliminates generic boilerplate questions in favor of deep, context-driven conversation.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 text-left">
          
          {/* Card 1: Resume Grounding (Span 2) */}
          <div className="md:col-span-2 card-editorial space-y-6 flex flex-col justify-between hover-lift">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-white shadow-warm">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-heading font-bold text-[#1C1917]">100% Resume Grounding</h3>
              <p className="text-sm text-[#57534E] leading-relaxed max-w-md">
                Every prompt connects directly to your past employment history, tech stack choices, and project metrics so you practice telling your real story effectively.
              </p>
            </div>

            <div className="glass-card border border-[rgba(181,155,122,0.18)] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-sm font-heading">
                <span className="font-semibold text-[#1C1917]">Extracted Work Context</span>
                <span className="text-[#B6844F] font-mono text-xs font-bold">100% Matched</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1.5 rounded-lg bg-[#B6844F]/10 text-[#B6844F] text-xs font-mono font-medium border border-[#B6844F]/20">React 18</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#B6844F]/10 text-[#B6844F] text-xs font-mono font-medium border border-[#B6844F]/20">TypeScript</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#B6844F]/10 text-[#B6844F] text-xs font-mono font-medium border border-[#B6844F]/20">Micro-frontends</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#B6844F]/10 text-[#B6844F] text-xs font-mono font-medium border border-[#B6844F]/20">WebSocket Streaming</span>
              </div>
            </div>
          </div>

          {/* Card 2: Adaptive Difficulty */}
          <div className="card-floating space-y-6 flex flex-col justify-between hover-lift">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#1C1917] text-white flex items-center justify-center shadow-warm-sm">
                <Sliders className="w-6 h-6 text-[#EAD8C0]" />
              </div>
              <h3 className="text-xl font-heading font-bold text-[#1C1917]">Adaptive Rigor</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Follow-ups automatically probe deeper into technical tradeoffs based on the strength of your answers.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl border border-[rgba(181,155,122,0.18)] text-sm space-y-2.5">
              <div className="flex justify-between text-xs font-heading font-semibold">
                <span className="text-[#A8A29E]">Target Level</span>
                <span className="text-[#B6844F] font-mono">Senior / Lead</span>
              </div>
              <div className="w-full h-2 bg-[#EAD8C0]/30 rounded-full overflow-hidden border border-[rgba(181,155,122,0.12)]">
                <div className="h-full gradient-primary rounded-full w-[85%]" />
              </div>
            </div>
          </div>

          {/* Card 3: Voice & Speech API - White Card (uniform) */}
          <div className="bg-white border border-[rgba(181,155,122,0.18)] rounded-xl p-8 shadow-warm space-y-6 flex flex-col justify-between hover:shadow-warm-lg transition-all">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl gradient-primary text-white flex items-center justify-center shadow-warm">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-heading font-bold text-[#1C1917]">Voice Interaction</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Speak answers naturally using browser Speech Recognition with audio prompts for realistic conversation.
              </p>
            </div>

            <div className="flex items-center gap-2.5 justify-center py-3 bg-[#22C55E]/10 rounded-xl border border-[#22C55E]/20 text-xs font-mono text-[#22C55E] font-semibold">
              <Volume2 className="w-4 h-4 animate-pulse" /> Speech-to-Text Active
            </div>
          </div>

        </div>
      </section>


      {/* PRODUCT PREVIEW SHOWCASE */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto space-y-12 text-center relative z-10">
        <div className="space-y-3 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B6844F]/10 border border-[#B6844F]/20 text-[#B6844F] text-sm font-semibold">
            <Compass className="w-4 h-4" />
            <span className="font-heading">Platform Interactive Tour</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-heading font-bold text-[#1C1917] tracking-tight">
            Explore the VIVAI Workspace
          </h2>
          <p className="text-[#57534E] text-lg leading-relaxed">
            Switch views below to inspect the interview workflow in detail.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="inline-flex items-center gap-2 p-2 rounded-2xl glass-panel border border-[rgba(181,155,122,0.25)] shadow-warm-sm">
          <button
            onClick={() => setActivePreviewTab('studio')}
            className={`px-6 py-3 rounded-xl text-sm font-heading font-semibold transition-all cursor-pointer ${
              activePreviewTab === 'studio'
                ? 'gradient-primary text-white shadow-warm'
                : 'text-[#57534E] hover:text-[#1C1917] hover:bg-white/50'
            }`}
          >
            Practice Studio
          </button>
          <button
            onClick={() => setActivePreviewTab('report')}
            className={`px-6 py-3 rounded-xl text-sm font-heading font-semibold transition-all cursor-pointer ${
              activePreviewTab === 'report'
                ? 'gradient-primary text-white shadow-warm'
                : 'text-[#57534E] hover:text-[#1C1917] hover:bg-white/50'
            }`}
          >
            Evaluation Report
          </button>
          <button
            onClick={() => setActivePreviewTab('analytics')}
            className={`px-6 py-3 rounded-xl text-sm font-heading font-semibold transition-all cursor-pointer ${
              activePreviewTab === 'analytics'
                ? 'gradient-primary text-white shadow-warm'
                : 'text-[#57534E] hover:text-[#1C1917] hover:bg-white/50'
            }`}
          >
            Analytics Dashboard
          </button>
        </div>

        {/* Showcase Frame */}
        <div className="glass-panel border border-white/90 rounded-2xl p-8 sm:p-10 shadow-warm-xl text-left max-w-4xl mx-auto gradient-border">
          <AnimatePresence mode="wait">
            {activePreviewTab === 'studio' && (
              <motion.div
                key="studio"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between pb-5 border-b border-[rgba(181,155,122,0.18)]">
                  <div className="space-y-1">
                    <h3 className="text-lg font-heading font-bold text-[#1C1917]">Live Interview Studio</h3>
                    <p className="text-sm text-[#57534E]">IDE-style workspace with real-time question parsing & transcript</p>
                  </div>
                  <span className="px-4 py-2 rounded-lg bg-[#B6844F]/10 text-[#B6844F] text-sm font-mono font-semibold border border-[#B6844F]/20">
                    Question 2 of 5
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-5 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] space-y-2 shadow-warm-sm">
                    <p className="text-sm font-heading font-bold text-[#1C1917] flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#B6844F]" /> Grounded Questions
                    </p>
                    <p className="text-xs text-[#57534E] leading-relaxed">Grounded in your resume projects and selected role difficulty level.</p>
                  </div>
                  <div className="p-5 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] space-y-2 shadow-warm-sm">
                    <p className="text-sm font-heading font-bold text-[#1C1917] flex items-center gap-2">
                      <Mic className="w-4 h-4 text-[#B6844F]" /> Speech Input
                    </p>
                    <p className="text-xs text-[#57534E] leading-relaxed">Speech Recognition transcribes spoken responses in real time.</p>
                  </div>
                  <div className="p-5 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] space-y-2 shadow-warm-sm">
                    <p className="text-sm font-heading font-bold text-[#1C1917] flex items-center gap-2">
                      <Brain className="w-4 h-4 text-[#B6844F]" /> Live STAR Guidance
                    </p>
                    <p className="text-xs text-[#57534E] leading-relaxed">Flags missing Situation, Task, Action, or Results elements.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {activePreviewTab === 'report' && (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between pb-5 border-b border-[rgba(181,155,122,0.18)]">
                  <div className="space-y-1">
                    <h3 className="text-lg font-heading font-bold text-[#1C1917]">Evaluation Report</h3>
                    <p className="text-sm text-[#57534E]">6-pillar score report with breakdown and actionable coaching</p>
                  </div>
                  <span className="px-4 py-2 rounded-lg gradient-primary text-white text-sm font-mono font-bold shadow-warm">
                    Overall Score: 84/100
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Technical Depth', score: '88/100' },
                    { label: 'STAR Alignment', score: '82/100' },
                    { label: 'Communication', score: '85/100' },
                    { label: 'Problem Solving', score: '80/100' },
                    { label: 'Completeness', score: '86/100' },
                    { label: 'Tradeoff Evaluation', score: '83/100' }
                  ].map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] flex justify-between items-center shadow-warm-sm">
                      <span className="text-sm text-[#1C1917] font-semibold font-heading">{item.label}</span>
                      <span className="text-sm font-num font-bold text-[#B6844F]">{item.score}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activePreviewTab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between pb-5 border-b border-[rgba(181,155,122,0.18)]">
                  <div className="space-y-1">
                    <h3 className="text-lg font-heading font-bold text-[#1C1917]">Analytics & History</h3>
                    <p className="text-sm text-[#57534E]">Track competency growth and recommendations across all sessions</p>
                  </div>
                  <span className="px-4 py-2 rounded-lg bg-[#A8A29E]/20 text-[#1C1917] text-sm font-mono font-semibold border border-[rgba(181,155,122,0.18)]">
                    Historical Log
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-5 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] space-y-3 shadow-warm-sm">
                    <p className="text-sm font-heading font-bold text-[#1C1917]">Competency Progress</p>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-xs mb-2">
                          <span className="text-[#57534E] font-medium">Frontend Architecture</span>
                          <span className="font-num font-bold text-[#B6844F]">90%</span>
                        </div>
                        <div className="w-full h-2 bg-[#EAD8C0]/40 rounded-full overflow-hidden border border-[rgba(181,155,122,0.12)]">
                          <div className="h-full gradient-primary rounded-full w-[90%]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] space-y-3 shadow-warm-sm">
                    <p className="text-sm font-heading font-bold text-[#1C1917]">Action Plan Highlights</p>
                    <ul className="text-xs text-[#57534E] space-y-2">
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#B6844F] shrink-0" />
                        <span>Elaborate more on quantifiable metrics in STAR results</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#B6844F] shrink-0" />
                        <span>Review memory vs latency caching tradeoffs</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>


      {/* FINAL CTA SECTION - Dark Premium */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto relative z-10">
        <div className="glass-dark text-white rounded-3xl p-12 sm:p-20 text-center space-y-10 shadow-warm-xl relative overflow-hidden border border-white/10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-[#B6844F]/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-2xl mx-auto space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B6844F]/20 border border-[#B6844F]/30 text-[#EAD8C0] text-sm font-semibold">
              <span className="font-heading">Start Practicing Immediately</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-heading font-bold tracking-tight text-white leading-tight">
              Ready to ace your next technical interview?
            </h2>
            <p className="text-[#EAD8C0] text-base sm:text-lg leading-relaxed">
              Upload your resume and enter a personalized practice session grounded in your experience.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-4 relative z-10">
            <button
              id="final-cta-start-btn"
              onClick={() => onNavigate('setup')}
              className="w-full sm:w-auto px-10 py-5 rounded-xl gradient-primary text-white font-semibold text-base shadow-warm-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer font-heading"
            >
              <span>Start Free Practice Session</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              id="final-cta-resume-btn"
              onClick={() => onNavigate('resume')}
              className="w-full sm:w-auto px-9 py-5 rounded-xl glass-dark hover:bg-[#1C1917] text-white font-semibold text-base border border-[#57534E]/60 transition-all flex items-center justify-center gap-3 cursor-pointer font-heading"
            >
              <FileText className="w-5 h-5 text-[#B6844F]" />
              <span>Upload Resume</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};

