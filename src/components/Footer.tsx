import React from 'react';
import { Bot, Shield, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-white border-t border-[rgba(181,155,122,0.18)] text-[#57534E] py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-sm">
        
        {/* Left Brand Info */}
        <div 
          onClick={() => onNavigate?.('landing')}
          className="flex items-center gap-4 cursor-pointer group"
          title="Go to Home"
        >
          <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center text-white shadow-warm group-hover:scale-105 transition-transform relative">
            <Bot className="w-5 h-5 relative z-10" />
            <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <div>
            <p className="font-bold text-[#1C1917] font-heading text-lg group-hover:text-[#B6844F] transition-colors">VIVAI</p>
            <p className="text-xs text-[#A8A29E] font-heading mt-0.5 group-hover:text-[#B6844F]/70 transition-colors">Prepare smarter. Perform better.</p>
          </div>
        </div>

        {/* Center Highlights */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-[#57534E]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#B6844F]" />
            <span className="font-heading">Resume-Tailored</span>
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#B6844F]" />
            <span className="font-heading">Real-Time Feedback</span>
          </span>
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#B6844F]" />
            <span className="font-heading">Private & Secure</span>
          </span>
        </div>

        {/* Right Copyright */}
        <div className="flex flex-col items-center md:items-end gap-2">
          <p className="text-xs text-[#A8A29E]">
            © {new Date().getFullYear()} VIVAI Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

