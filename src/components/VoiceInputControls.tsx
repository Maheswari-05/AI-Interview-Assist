import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Volume2, VolumeX, RotateCcw, Sparkles } from 'lucide-react';

interface VoiceInputControlsProps {
  isListening: boolean;
  transcript: string;
  isSpeaking: boolean;
  micSupported: boolean;
  speechSupported: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onClearTranscript: () => void;
  onSpeakText?: () => void;
  onStopSpeaking?: () => void;
}

export const VoiceInputControls: React.FC<VoiceInputControlsProps> = ({
  isListening,
  transcript,
  isSpeaking,
  micSupported,
  speechSupported,
  onStartListening,
  onStopListening,
  onClearTranscript,
  onSpeakText,
  onStopSpeaking,
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-floating space-y-4" 
      id="voice-controls-panel"
    >
      
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border shadow-warm-sm ${isListening ? 'bg-[#DC2626]/10 border-[#DC2626]/30 text-[#DC2626] animate-pulse' : 'gradient-primary text-white'}`}>
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#1C1917] uppercase tracking-wider font-heading">Speech Recognition</h4>
            <p className="text-xs text-[#A8A29E] mt-0.5">
              {isListening ? 'Microphone Active – Speak your answer...' : micSupported ? 'Click mic to record spoken response' : 'Web Speech API not supported'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Mic Toggle Button */}
          {micSupported && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              id="voice-mic-btn"
              type="button"
              onClick={isListening ? onStopListening : onStartListening}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all font-heading ${
                isListening
                  ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-warm animate-pulse'
                  : 'gradient-primary text-white shadow-warm hover:shadow-warm-lg'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? 'Stop Recording' : 'Start Voice Input'}</span>
            </motion.button>
          )}

          {/* Read Question Button */}
          {speechSupported && onSpeakText && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              id="voice-speak-btn"
              type="button"
              onClick={isSpeaking ? onStopSpeaking : onSpeakText}
              className={`p-2.5 rounded-xl border text-sm font-medium transition-all ${
                isSpeaking
                  ? 'bg-[#D97706]/10 border-[#D97706]/30 text-[#D97706]'
                  : 'glass-card border-[rgba(181,155,122,0.25)] text-[#57534E] hover:bg-white'
              }`}
              title={isSpeaking ? 'Stop speaking question' : 'Read question aloud'}
            >
              {isSpeaking ? <VolumeX className="w-5 h-5 animate-bounce" /> : <Volume2 className="w-5 h-5" />}
            </motion.button>
          )}
        </div>
      </div>

      {/* Live Waveform Indicator when Listening */}
      <AnimatePresence>
        {isListening && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-center gap-2 py-3 bg-[#DC2626]/10 rounded-xl border border-[#DC2626]/20"
          >
            <span className="w-1.5 h-6 bg-[#DC2626] rounded-full animate-bounce [animation-delay:0ms]"></span>
            <span className="w-1.5 h-8 bg-[#DC2626] rounded-full animate-bounce [animation-delay:150ms]"></span>
            <span className="w-1.5 h-10 bg-[#B6844F] rounded-full animate-bounce [animation-delay:300ms]"></span>
            <span className="w-1.5 h-7 bg-[#B6844F] rounded-full animate-bounce [animation-delay:450ms]"></span>
            <span className="w-1.5 h-5 bg-[#DC2626] rounded-full animate-bounce [animation-delay:600ms]"></span>
            <span className="text-xs font-mono text-[#DC2626] font-semibold ml-3">Listening to speech...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Speech Transcript Preview */}
      <AnimatePresence>
        {transcript && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card p-4 rounded-xl border border-[rgba(181,155,122,0.18)] relative"
          >
            <div className="flex items-center justify-between text-xs text-[#A8A29E] mb-2">
              <span className="flex items-center gap-2 font-semibold text-[#B6844F] font-heading">
                Live Transcribed Answer
              </span>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                id="voice-clear-btn"
                type="button"
                onClick={onClearTranscript}
                className="hover:text-[#DC2626] flex items-center gap-1.5 font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </motion.button>
            </div>
            <p className="text-sm text-[#1C1917] leading-relaxed font-mono">{transcript}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

