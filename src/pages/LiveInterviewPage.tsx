import React, { useState, useEffect } from 'react';
import { useInterview } from '../contexts/InterviewContext.js';
import { QuestionCard } from '../components/QuestionCard.js';
import { EvaluationCard } from '../components/EvaluationCard.js';
import { VoiceInputControls } from '../components/VoiceInputControls.js';
import { AiThinkingAnimation } from '../components/AiThinkingAnimation.js';
import { useTabBlocker } from '../hooks/useTabBlocker.js';
import { Send, ArrowRight, Flag, MessageSquare, AlertTriangle } from 'lucide-react';

interface LiveInterviewPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const LiveInterviewPage: React.FC<LiveInterviewPageProps> = ({ onNavigate }) => {
  const {
    sessionId,
    setupOptions,
    currentQuestion,
    questionIndex,
    totalQuestions,
    timeRemainingSeconds,
    isAiThinking,
    activeAgentName,
    isInterviewActive,
    isInterviewFinished,
    answers,
    speech,
    submitAnswer,
    finishInterviewEarly,
  } = useInterview();

  const [typedResponse, setTypedResponse] = useState<string>('');
  const [inputTab, setInputTab] = useState<'text' | 'voice'>('text');
  const [focusWarning, setFocusWarning] = useState<boolean>(false);

  // Use tab blocker to prevent tab switching during interview
  const tabBlocker = useTabBlocker(
    !isInterviewFinished && isInterviewActive,
    (switchCount) => {
      console.warn(`Tab switch attempt #${switchCount}`);
      setFocusWarning(true);
      setTimeout(() => setFocusWarning(false), 5000);
    },
    () => {
      console.warn('Interview window lost focus');
      setFocusWarning(true);
      setTimeout(() => setFocusWarning(false), 5000);
    }
  );

  // Sync voice transcript to response box if voice input used
  useEffect(() => {
    if (inputTab === 'voice' && speech.transcript) {
      // Simply set the transcript as-is from the voice hook
      // Don't append - the hook already handles interim/final properly
      setTypedResponse(speech.transcript);
    }
  }, [speech.transcript, inputTab]);

  // If session finished, route to results page
  useEffect(() => {
    if (isInterviewFinished && sessionId) {
      onNavigate('result', { sessionId });
    }
  }, [isInterviewFinished, sessionId]);

  if (!currentQuestion) {
    return (
      <div className="py-24 text-center space-y-3 max-w-md mx-auto">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-medium text-slate-500">Preparing Interview Room...</p>
      </div>
    );
  }

  const currentEvaluation = answers[currentQuestion.id]?.evaluation;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!typedResponse.trim() || isAiThinking) return;

    const responseToSubmit = typedResponse.trim();
    setTypedResponse('');
    speech.resetTranscript();

    await submitAnswer(responseToSubmit, inputTab === 'voice' ? 'voice' : 'typed');
  };

  return (
    <div className="space-y-8 py-10 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto min-h-screen" id="live-interview-room">
      
      {/* Top Session Progress Bar - Premium Glass */}
      <div className="card-floating flex flex-wrap items-center justify-between gap-4 text-sm">
        <div className="flex items-center gap-4">
          <span className="w-3 h-3 rounded-full bg-[#22C55E] animate-pulse"></span>
          <div>
            <p className="font-semibold text-[#1C1917] font-heading text-base">{setupOptions?.jobRole || 'Software Engineer'} Practice</p>
            <p className="text-xs text-[#A8A29E] font-mono mt-0.5">
              Session {sessionId} • {setupOptions?.interviewType} ({setupOptions?.difficulty})
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-5">
          <div className="w-40 sm:w-56 h-2 bg-[#EAD8C0]/30 rounded-full overflow-hidden border border-[rgba(181,155,122,0.18)]">
            <div
              className="h-full gradient-primary rounded-full transition-all duration-300"
              style={{ width: `${Math.round(((questionIndex + 1) / totalQuestions) * 100)}%` }}
            ></div>
          </div>

          <button
            id="finish-interview-early-btn"
            onClick={finishInterviewEarly}
            className="px-4 py-2 rounded-lg glass-panel hover:bg-white text-[#57534E] border border-[rgba(181,155,122,0.25)] font-medium text-sm transition-all flex items-center gap-2 cursor-pointer font-heading"
          >
            <Flag className="w-4 h-4 text-[#A8A29E]" />
            <span>End Session</span>
          </button>
        </div>
      </div>

      {/* Reasoning Banner */}
      {isAiThinking && (
        <AiThinkingAnimation
          agentName={activeAgentName}
          message={
            activeAgentName === 'Evaluation Agent'
              ? 'Analyzing response across technical criteria...'
              : 'Formulating follow-up question...'
          }
        />
      )}

      {/* Tab Focus Warning with Enhanced Alert */}
      {focusWarning && (
        <div className="animate-fade-in-up fixed top-20 left-1/2 transform -translate-x-1/2 px-6 py-4 rounded-xl bg-[#DC2626]/90 text-white font-semibold text-sm shadow-lg z-50 max-w-md text-center flex items-center justify-center gap-2 border border-[#DC2626]/50">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>⚠️ Tab switching detected and blocked. Please stay focused on the interview.</span>
        </div>
      )}
      
      {/* Tab Blocker Status Badge */}
      {tabBlocker.isTabActive === false && (
        <div className="sticky top-24 z-40 px-4 py-3 bg-[#F59E0B]/10 border-l-4 border-[#F59E0B] text-[#92400E] text-sm font-medium rounded flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Tab switching attempt #{tabBlocker.tabSwitchCount}. Focus must remain on interview.
        </div>
      )}

      {/* Question Card */}
      <QuestionCard
        question={currentQuestion}
        questionNumber={questionIndex + 1}
        totalQuestions={totalQuestions}
        timeRemainingSeconds={timeRemainingSeconds}
        onReadAloud={() => speech.speakText(currentQuestion.questionText)}
        isSpeaking={speech.isSpeaking}
      />

      {/* Web Speech Voice Controls */}
      <VoiceInputControls
        isListening={speech.isListening}
        transcript={speech.transcript}
        isSpeaking={speech.isSpeaking}
        micSupported={speech.micSupported}
        speechSupported={speech.speechSupported}
        onStartListening={speech.startListening}
        onStopListening={speech.stopListening}
        onClearTranscript={speech.resetTranscript}
        onSpeakText={() => speech.speakText(currentQuestion.questionText)}
        onStopSpeaking={speech.stopSpeaking}
      />

      {/* Answer Submission Area - Premium Form */}
      <form onSubmit={handleSubmit} className="card-floating space-y-6">
        
        <div className="flex items-center justify-between border-b border-[rgba(181,155,122,0.12)] pb-4">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-[#B6844F]" />
            <h3 className="text-base font-semibold text-[#1C1917] font-heading">Your Answer</h3>
          </div>

          {/* Mode Tabs - Refined */}
          <div className="flex items-center gap-2 glass-card p-1.5 rounded-xl border border-[rgba(181,155,122,0.18)] text-sm">
            <button
              type="button"
              onClick={() => setInputTab('text')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all cursor-pointer font-heading ${
                inputTab === 'text' ? 'bg-white text-[#1C1917] shadow-warm-sm' : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Text / Code
            </button>
            <button
              type="button"
              onClick={() => setInputTab('voice')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all cursor-pointer font-heading ${
                inputTab === 'voice' ? 'bg-white text-[#1C1917] shadow-warm-sm' : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Voice Transcript
            </button>
          </div>
        </div>

        {/* Response Input */}
        <textarea
          id="candidate-answer-textarea"
          rows={7}
          value={typedResponse}
          onChange={(e) => setTypedResponse(e.target.value)}
          placeholder={
            inputTab === 'voice'
              ? 'Click "Start Voice Input" above and speak your response. Transcribed speech will appear here...'
              : 'Write a structured technical answer. You can include code snippets, logic breakdowns, or trade-offs...'
          }
          className="w-full p-5 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm sm:text-base text-[#1C1917] font-mono focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] leading-relaxed transition-all"
        ></textarea>

        {/* Submit Actions */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[#A8A29E] hidden sm:block font-mono">
            Click Submit to trigger evaluation and receive follow-up.
          </p>

          <button
            id="submit-answer-btn"
            type="submit"
            disabled={!typedResponse.trim() || isAiThinking}
            className={`py-3 px-6 rounded-xl font-semibold text-sm transition-all flex items-center gap-2.5 cursor-pointer font-heading ${
              !typedResponse.trim() || isAiThinking
                ? 'glass-card text-[#A8A29E] border border-[rgba(181,155,122,0.18)] cursor-not-allowed'
                : 'gradient-primary text-white shadow-warm hover:shadow-warm-lg hover:scale-[1.02]'
            }`}
          >
            <span>Submit Response</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Instant Evaluation Card if available for current question */}
      {currentEvaluation && (
        <div className="space-y-6">
          <EvaluationCard evaluation={currentEvaluation} />

          <div className="text-right">
            <button
              id="next-question-btn"
              onClick={() => {
                setTypedResponse('');
                speech.resetTranscript();
              }}
              className="py-3 px-6 rounded-xl gradient-primary text-white font-semibold text-sm shadow-warm hover:shadow-warm-lg transition-all inline-flex items-center gap-2.5 cursor-pointer font-heading hover:scale-[1.02]"
            >
              <span>Next Question</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};


export default LiveInterviewPage;
