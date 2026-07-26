import React, { useState } from 'react';
import { useInterview } from '../contexts/InterviewContext.js';
import { InterviewSetupOptions, ExperienceLevel, InterviewDifficulty, InterviewType } from '../types/index.js';
import { AiThinkingAnimation } from '../components/AiThinkingAnimation.js';
import { Bot, Briefcase, Clock, Zap, Shield, Sparkles, ArrowRight, CheckCircle2, Sliders } from 'lucide-react';

interface InterviewSetupPageProps {
  onNavigate: (page: string) => void;
}

export const InterviewSetupPage: React.FC<InterviewSetupPageProps> = ({ onNavigate }) => {
  const { startInterview, uploadedResume, isAiThinking, activeAgentName } = useInterview();

  const [jobRole, setJobRole] = useState<string>('Frontend Developer');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('1 Year');
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>('Medium');
  const [interviewType, setInterviewType] = useState<InterviewType>('Technical');
  const [durationMinutes, setDurationMinutes] = useState<number>(10);

  const rolesList = [
    { name: 'Frontend Developer', desc: 'React 19, TypeScript, Virtual DOM, CSS & Web Vitals' },
    { name: 'Backend Developer', desc: 'Node.js, Microservices, PostgreSQL, Caching & System Design' },
    { name: 'Java Developer', desc: 'Core Java, Spring Boot, Multithreading & Garbage Collection' },
    { name: 'Python Developer', desc: 'Python Mechanics, FastAPI, Asyncio & Data Structures' },
    { name: 'MERN Developer', desc: 'MongoDB, Express, React, Node.js & Full-Stack Auth' },
    { name: 'AI Engineer', desc: 'Transformers, Gemini API, RAG, Vector DBs & Quantization' },
    { name: 'DevOps Engineer', desc: 'Docker, K8s, CI/CD, Terraform & Infrastructure Security' },
  ];

  const experienceOptions: ExperienceLevel[] = ['Fresher', '1 Year', '2 Years', '5+ Years'];
  const difficultyOptions: InterviewDifficulty[] = ['Easy', 'Medium', 'Hard', 'Adaptive'];
  const typeOptions: InterviewType[] = ['Technical', 'Coding', 'System Design' as any, 'Behavioral', 'Mixed'];
  const durationOptions = [
    { mins: 10, label: '10 Minutes', questions: '4-5 Questions' },
    { mins: 20, label: '20 Minutes', questions: '7-8 Questions' },
    { mins: 30, label: '30 Minutes', questions: '10-12 Questions' },
  ];

  const handleStart = async () => {
    const options: InterviewSetupOptions = {
      jobRole,
      experienceLevel,
      difficulty,
      interviewType,
      durationMinutes,
    };
    await startInterview(options);
    onNavigate('live');
  };

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto" id="interview-setup-page">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B6844F]/10 border border-[#B6844F]/20 text-[#B6844F] text-sm font-semibold">
          <Sliders className="w-4 h-4" /> Interview Planner Agent
        </div>
        <h1 className="text-4xl font-heading font-bold tracking-tight text-[#1C1917]">Configure Your Mock Interview</h1>
        <p className="text-sm text-[#57534E] leading-relaxed">
          Select target role, difficulty, and duration. The AI Planner Agent will synthesize your resume profile to formulate a tailored strategy.
        </p>
      </div>

      {isAiThinking && (
        <AiThinkingAnimation
          agentName={activeAgentName}
          message="Interview Planner Agent constructing dynamic topic weightings and difficulty progression..."
        />
      )}

      {/* Resume Banner Status */}
      <div className="card-floating flex flex-wrap items-center justify-between gap-4 text-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl gradient-primary text-white border border-[#B6844F]/20 shadow-warm-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-[#1C1917] font-heading">
              {uploadedResume ? `Resume Active: ${uploadedResume.fileName}` : 'No Resume Uploaded (Generic Role Setup)'}
            </p>
            <p className="text-xs text-[#57534E] mt-0.5">
              {uploadedResume
                ? `${uploadedResume.skills.length} skills & ${uploadedResume.weakAreas.length} weak areas loaded for adaptive targeting`
                : 'Upload resume for hyper-personalized interview questions based on your background'}
            </p>
          </div>
        </div>

        {!uploadedResume && (
          <button
            onClick={() => onNavigate('resume')}
            className="px-4 py-2 rounded-xl glass-card hover:bg-white text-[#B6844F] border border-[#B6844F]/25 font-semibold text-sm transition-all font-heading"
          >
            Upload Resume First
          </button>
        )}
      </div>

      {/* Setup Form Grid */}
      <div className="card-floating space-y-8">
        
        {/* Step 1: Select Target Role */}
        <div className="space-y-4">
          <label className="text-sm font-semibold text-[#1C1917] uppercase tracking-wider flex items-center gap-2 font-heading">
            <Briefcase className="w-5 h-5 text-[#B6844F]" /> 1. Select Target Job Role
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rolesList.map((r) => {
              const isSelected = jobRole === r.name;
              return (
                <div
                  key={r.name}
                  id={`role-option-${r.name.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setJobRole(r.name)}
                  className={`p-5 rounded-xl border cursor-pointer transition-all shadow-warm-sm ${
                    isSelected
                      ? 'bg-white border-[#B6844F]/40 text-[#1C1917] shadow-warm'
                      : 'bg-white border-[rgba(181,155,122,0.18)] hover:bg-[#EAD8C0]/30 hover:border-[#B6844F]/25 text-[#57534E]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-sm font-heading">{r.name}</h3>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-[#B6844F]" />}
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">{r.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Experience & Difficulty */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Experience */}
          <div className="space-y-4">
            <label className="text-sm font-semibold text-[#1C1917] uppercase tracking-wider flex items-center gap-2 font-heading">
              <Zap className="w-5 h-5 text-[#D97706]" /> 2. Experience Level
            </label>
            <div className="grid grid-cols-2 gap-3">
              {experienceOptions.map((exp) => (
                <button
                  key={exp}
                  type="button"
                  onClick={() => setExperienceLevel(exp)}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all font-heading ${
                    experienceLevel === exp
                      ? 'bg-[#D97706]/10 border-[#D97706]/40 text-[#D97706] shadow-warm-sm'
                      : 'bg-white border-[rgba(181,155,122,0.18)] text-[#57534E] hover:bg-[#EAD8C0]/30 hover:text-[#1C1917] hover:border-[#B6844F]/25'
                  }`}
                >
                  {exp}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-4">
            <label className="text-sm font-semibold text-[#1C1917] uppercase tracking-wider flex items-center gap-2 font-heading">
              <Shield className="w-5 h-5 text-[#B6844F]" /> 3. Target Difficulty
            </label>
            <div className="grid grid-cols-2 gap-3">
              {difficultyOptions.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficulty(diff)}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all font-heading ${
                    difficulty === diff
                      ? 'bg-[#B6844F]/10 border-[#B6844F]/40 text-[#B6844F] shadow-warm-sm'
                      : 'bg-white border-[rgba(181,155,122,0.18)] text-[#57534E] hover:bg-[#EAD8C0]/30 hover:text-[#1C1917] hover:border-[#B6844F]/25'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Step 3: Interview Type & Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Type */}
          <div className="space-y-4">
            <label className="text-sm font-semibold text-[#1C1917] uppercase tracking-wider flex items-center gap-2 font-heading">
              <Bot className="w-5 h-5 text-[#B6844F]" /> 4. Interview Type
            </label>
            <div className="flex flex-wrap gap-3">
              {typeOptions.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setInterviewType(type)}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all font-heading ${
                    interviewType === type
                      ? 'bg-[#B6844F]/10 border-[#B6844F]/40 text-[#B6844F] shadow-warm-sm'
                      : 'bg-white border-[rgba(181,155,122,0.18)] text-[#57534E] hover:bg-[#EAD8C0]/30 hover:text-[#1C1917] hover:border-[#B6844F]/25'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-4">
            <label className="text-sm font-semibold text-[#1C1917] uppercase tracking-wider flex items-center gap-2 font-heading">
              <Clock className="w-5 h-5 text-[#B6844F]" /> 5. Session Duration
            </label>
            <div className="grid grid-cols-3 gap-3">
              {durationOptions.map((dur) => (
                <button
                  key={dur.mins}
                  type="button"
                  onClick={() => setDurationMinutes(dur.mins)}
                  className={`p-4 rounded-xl border text-center transition-all ${
                    durationMinutes === dur.mins
                      ? 'bg-[#B6844F]/10 border-[#B6844F]/40 text-[#B6844F] shadow-warm-sm'
                      : 'bg-white border-[rgba(181,155,122,0.18)] text-[#57534E] hover:bg-[#EAD8C0]/30 hover:text-[#1C1917] hover:border-[#B6844F]/25'
                  }`}
                >
                  <p className="text-sm font-bold font-heading">{dur.label}</p>
                  <p className="text-xs opacity-75 mt-1">{dur.questions}</p>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Start Button */}
        <div className="pt-6 border-t border-[rgba(181,155,122,0.12)]">
          <button
            id="start-interview-session-btn"
            onClick={handleStart}
            disabled={isAiThinking}
            className="w-full py-4 rounded-xl gradient-primary disabled:opacity-50 text-white font-semibold text-base shadow-warm hover:shadow-warm-lg transition-all flex items-center justify-center gap-3 font-heading"
          >
            <span>Generate Strategy & Enter Live Interview Room</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
};



export default InterviewSetupPage;
