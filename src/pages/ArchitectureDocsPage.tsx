import React, { useState } from 'react';
import { Cpu, Terminal, Bot, Sparkles, Database, FileText, Zap, Shield, Code2 } from 'lucide-react';
import { RESUME_ANALYZER_PROMPT } from '../../server/prompts/resume.prompt.js';
import { INTERVIEW_PLANNER_PROMPT } from '../../server/prompts/planner.prompt.js';
import { QUESTION_GENERATOR_PROMPT } from '../../server/prompts/question.prompt.js';
import { EVALUATION_AGENT_PROMPT } from '../../server/prompts/evaluation.prompt.js';
import { CAREER_COACH_PROMPT } from '../../server/prompts/coach.prompt.js';

export const ArchitectureDocsPage: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<string>('resume');

  const agentsMap = [
    {
      id: 'resume',
      name: 'Agent 1: Resume Analyzer Agent',
      icon: FileText,
      role: 'Parses candidate PDF / raw resume text to extract skills, experience years, education, certifications, and weak areas into structured JSON.',
      prompt: RESUME_ANALYZER_PROMPT,
    },
    {
      id: 'planner',
      name: 'Agent 2: Interview Planner Agent',
      icon: Zap,
      role: 'Reads target role, difficulty, duration, and resume profile to construct a dynamic topic strategy and progression curve.',
      prompt: INTERVIEW_PLANNER_PROMPT,
    },
    {
      id: 'question',
      name: 'Agent 3: Question Generator Agent',
      icon: Bot,
      role: 'Generates non-hardcoded questions adapting to candidate performance, weak areas, and previous evaluation feedback.',
      prompt: QUESTION_GENERATOR_PROMPT,
    },
    {
      id: 'evaluation',
      name: 'Agent 5: Evaluation Agent',
      icon: Shield,
      role: 'Evaluates responses across 6 core metrics (Technical Accuracy, Communication, Confidence, Completeness, Problem Solving, Best Practices).',
      prompt: EVALUATION_AGENT_PROMPT,
    },
    {
      id: 'coach',
      name: 'Agent 6: Career Coach Agent',
      icon: Sparkles,
      role: 'Synthesizes overall interview performance to create customized project ideas, course links, book recommendations, and learning roadmaps.',
      prompt: CAREER_COACH_PROMPT,
    },
  ];

  const current = agentsMap.find((a) => a.id === selectedAgent) || agentsMap[0];

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto" id="architecture-docs-page">
      
      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-medium">
          <Cpu className="w-3.5 h-3.5 text-indigo-600" /> LangGraph Technical Architecture
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">VIVAI Agentic System Architecture</h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
          Deep technical breakdown of VIVAI's multi-agent workflow, prompt engineering guidelines, state transitions, and memory architecture.
        </p>
      </div>

      {/* Visual LangGraph State Diagram */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-600" /> LangGraph Orchestration State Graph
        </h2>

        {/* Diagram Flow */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3 text-center">
          {[
            { step: 'START', label: 'Candidate Setup', desc: 'User & Resume input' },
            { step: 'Node 1', label: 'Resume Agent', desc: 'JSON Skill Profile' },
            { step: 'Node 2', label: 'Planner Agent', desc: 'Topic Strategy' },
            { step: 'Node 3', label: 'Question Agent', desc: 'Dynamic Adaptive Q' },
            { step: 'Node 4', label: 'Evaluation Agent', desc: '6 Metric Scoring' },
            { step: 'Node 5', label: 'Career Coach', desc: 'Roadmap & Projects' },
            { step: 'END', label: 'Report Generator', desc: 'PDF & Analytics' },
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-1 relative">
              <span className="text-[10px] font-mono font-semibold text-indigo-600 uppercase">{item.step}</span>
              <p className="text-xs font-bold text-slate-900">{item.label}</p>
              <p className="text-[10px] text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Agent Prompts Inspector */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-600" /> Specialized Agent Prompt Inspector
        </h2>

        {/* Agent Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
          {agentsMap.map((agent) => (
            <button
              key={agent.id}
              onClick={() => setSelectedAgent(agent.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedAgent === agent.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {agent.name.split(':')[1]}
            </button>
          ))}
        </div>

        {/* Selected Agent Details */}
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
            <h3 className="font-bold text-sm text-slate-900">{current.name}</h3>
            <p className="text-xs text-slate-600">{current.role}</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-2">
            <p className="text-[10px] font-mono font-semibold text-indigo-600 uppercase">System Prompt & Response Schema:</p>
            <pre className="text-xs text-slate-800 font-mono overflow-x-auto p-3 bg-white border border-slate-200/80 rounded-lg leading-relaxed max-h-96">
              <code>{current.prompt}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Memory Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs space-y-2">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-600" /> Short-Term Memory
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Maintained dynamically in LangGraph state machine (`LangGraphState`) for active interview questions, duration, timer, and active session history.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs space-y-2">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600" /> Long-Term Memory
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Persisted in PostgreSQL database models (`User`, `Resume`, `InterviewSession`, `InterviewQuestion`, `InterviewAnswer`, `Feedback`, `Progress`).
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs space-y-2">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-600" /> Semantic Memory
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Vector embeddings generated using Gemini Embeddings to enable semantic search across candidate skill clusters without exact keyword matching.
          </p>
        </div>
      </div>

    </div>
  );
};



export default ArchitectureDocsPage;
