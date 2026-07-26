import React from 'react';
import { motion } from 'motion/react';
import { Cpu, Sparkles } from 'lucide-react';

interface AiThinkingAnimationProps {
  agentName: string;
  message?: string;
}

export const AiThinkingAnimation: React.FC<AiThinkingAnimationProps> = ({
  agentName,
  message = 'Agentic workflow evaluating input & generating next node state...',
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="card-floating relative overflow-hidden my-6" 
      id="ai-thinking-card"
    >
      <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
        {/* Animated Ring Icon */}
        <div className="relative w-14 h-14 flex-shrink-0 flex items-center justify-center">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-2 border-[rgba(182,132,79,0.2)] border-t-[#B6844F]"
          />
          <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white shadow-warm">
            <Cpu className="w-5 h-5" />
          </div>
        </div>

        {/* Text and Status */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold bg-[#B6844F]/10 text-[#B6844F] border border-[#B6844F]/20 font-heading">
              {agentName}
            </span>
            <span className="text-xs uppercase font-mono tracking-wider text-[#22C55E] bg-[#22C55E]/10 px-3 py-1 rounded-lg border border-[#22C55E]/20 font-semibold">
              LangGraph Active
            </span>
          </div>

          <p className="text-base font-semibold text-[#1C1917] font-heading">{message}</p>
          <p className="text-sm text-[#A8A29E]">Gemini 2.5 Flash model synthesizing structured JSON context...</p>
        </div>

        {/* Node pulse dots */}
        <div className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] text-xs font-mono text-[#A8A29E]">
          {[0, 200, 400].map((delay) => (
            <motion.span
              key={delay}
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: delay / 1000 }}
              className="w-2.5 h-2.5 rounded-full bg-[#B6844F]"
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

