import React, { useState } from 'react';
import { useInterview } from '../contexts/InterviewContext.js';
import { AiThinkingAnimation } from '../components/AiThinkingAnimation.js';
import { Upload, FileText, CheckCircle2, AlertTriangle, Sparkles, ArrowRight, User } from 'lucide-react';

interface UploadResumePageProps {
  onNavigate: (page: string) => void;
}

export const UploadResumePage: React.FC<UploadResumePageProps> = ({ onNavigate }) => {
  const { uploadResumeText, uploadedResume, isAiThinking, activeAgentName } = useInterview();

  const [rawText, setRawText] = useState<string>('');
  const [fileName, setFileName] = useState<string>('resume.pdf');
  const [dragActive, setDragActive] = useState<boolean>(false);

  const sampleResume = `
Alex Mercer - Senior Full-Stack Engineer
Email: alex.mercer@dev.io | Location: San Francisco, CA

SUMMARY
Full Stack Engineer with 4 years of experience building modern React, TypeScript, and Node.js applications. Strong expertise in microservices, REST APIs, PostgreSQL database optimization, and cloud deployments.

SKILLS & TECHNOLOGIES
Languages: TypeScript, JavaScript, Python, SQL, HTML5, CSS3
Frontend: React 19, Next.js, Redux Toolkit, Tailwind CSS, Vite
Backend: Node.js, Express, REST APIs, GraphQL, WebSockets
Databases & Cloud: PostgreSQL, Redis, Docker, AWS S3, Vercel, Supabase

WORK EXPERIENCE
Senior Full Stack Developer | Tech Innovations Inc. | 2022 - Present
- Architected real-time analytics dashboard serving 50k active daily users using React, WebSockets, and Redis.
- Optimized PostgreSQL database queries reducing API latency by 45%.
- Integrated AI vector search features with OpenAI and Gemini API endpoints.

EDUCATION & CERTIFICATIONS
B.S. in Computer Science | UC Berkeley (2020)
AWS Certified Solutions Architect – Associate (2023)
  `.trim();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const text = await file.text();
      setRawText(text.length > 50 ? text : sampleResume);
    }
  };

  const handleAnalyze = async (textToProcess: string) => {
    const text = textToProcess || rawText || sampleResume;
    await uploadResumeText(text, fileName);
  };

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto" id="upload-resume-page">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B6844F]/10 border border-[#B6844F]/20 text-[#B6844F] text-sm font-semibold">
          <FileText className="w-4 h-4" /> Resume Analyzer Agent
        </div>
        <h1 className="text-4xl font-heading font-bold tracking-tight text-[#1C1917]">Resume Extraction & Skill Profiling</h1>
        <p className="text-sm text-[#57534E] leading-relaxed">
          Upload your resume PDF or paste raw text. The AI Resume Agent will extract your technical stack, experience level, and identify gap areas to generate tailored interview questions.
        </p>
      </div>

      {isAiThinking && (
        <AiThinkingAnimation
          agentName={activeAgentName}
          message="Resume Analyzer Agent reading document, extracting skills, and generating candidate profile..."
        />
      )}

      {/* Upload Box / Input Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Input Box */}
        <div className="card-floating space-y-5">
          <h2 className="text-lg font-heading font-bold text-[#1C1917] flex items-center gap-2">
            <Upload className="w-5 h-5 text-[#B6844F]" /> Upload or Paste Resume
          </h2>

          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files[0];
              if (file) {
                setFileName(file.name);
                file.text().then((txt) => setRawText(txt || sampleResume));
              }
            }}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
              dragActive ? 'border-[#B6844F] bg-[#B6844F]/10' : 'border-[rgba(181,155,122,0.25)] glass-card hover:border-[#B6844F]/40'
            }`}
          >
            <input type="file" accept=".pdf,.txt,.doc,.docx" onChange={handleFileUpload} className="hidden" id="resume-file-input" />
            <label htmlFor="resume-file-input" className="cursor-pointer space-y-3 block">
              <Upload className="w-10 h-10 text-[#B6844F] mx-auto" />
              <p className="text-sm font-semibold text-[#1C1917] font-heading">Drag & Drop PDF or Click to Browse File</p>
              <p className="text-xs text-[#57534E]">Supports PDF, TXT, DOCX files</p>
            </label>
          </div>

          <div className="relative flex items-center justify-center my-3">
            <div className="border-t border-[rgba(181,155,122,0.18)] w-full"></div>
            <span className="bg-white px-4 text-xs text-[#A8A29E] font-bold uppercase tracking-wider">Or Paste Text</span>
          </div>

          {/* Textarea */}
          <textarea
            id="resume-text-input"
            rows={8}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste your resume content here..."
            className="w-full p-4 glass-card border border-[rgba(181,155,122,0.18)] rounded-xl text-sm text-[#1C1917] font-mono focus:outline-none focus:border-[#B6844F]/40 focus:shadow-[0_0_0_3px_rgba(182,132,79,0.1)] leading-relaxed transition-all"
          ></textarea>

          {/* Buttons */}
          <div className="flex items-center gap-3">
            <button
              id="analyze-resume-btn"
              onClick={() => handleAnalyze(rawText)}
              disabled={isAiThinking}
              className="flex-1 py-3.5 px-5 rounded-xl gradient-primary disabled:opacity-50 text-white font-semibold text-sm shadow-warm hover:shadow-warm-lg transition-all flex items-center justify-center gap-2.5 font-heading"
            >
              <span>Analyze Resume with Agent</span>
            </button>

            <button
              id="load-sample-resume-btn"
              onClick={() => {
                setRawText(sampleResume);
                handleAnalyze(sampleResume);
              }}
              className="px-4 py-3.5 rounded-xl glass-card hover:bg-white text-[#57534E] font-semibold text-sm border border-[rgba(181,155,122,0.18)] transition-all"
              title="Load sample full-stack developer resume"
            >
              Load Sample
            </button>
          </div>
        </div>

        {/* Right: Extracted Profile Result */}
        <div className="card-floating space-y-5">
          <div className="flex items-center justify-between border-b border-[rgba(181,155,122,0.12)] pb-4">
            <h2 className="text-lg font-heading font-bold text-[#1C1917] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#22C55E]" /> Extracted Candidate Profile
            </h2>
            {uploadedResume && (
              <span className="px-3 py-1 rounded-full bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20 text-xs font-medium">
                Profile Saved
              </span>
            )}
          </div>

          {uploadedResume ? (
            <div className="space-y-5 text-sm">
              
              {/* Candidate Overview */}
              <div className="glass-card p-5 rounded-2xl border border-[rgba(181,155,122,0.18)] space-y-2.5">
                <div className="flex items-center justify-between text-[#1C1917] font-bold font-heading">
                  <span className="flex items-center gap-2 text-[#B6844F]">
                    <User className="w-5 h-5" /> {uploadedResume.candidateName || 'Alex Mercer'}
                  </span>
                  <span className="font-mono text-[#57534E] text-sm">{uploadedResume.experienceYears} Years Experience</span>
                </div>
                <p className="text-[#57534E] leading-relaxed text-xs">{uploadedResume.summary}</p>
              </div>

              {/* Skills Category Grid */}
              <div className="space-y-3">
                <p className="font-semibold text-[#57534E] uppercase font-mono text-xs tracking-wider">Extracted Skills & Tech Stack:</p>
                <div className="flex flex-wrap gap-2">
                  {uploadedResume.skills.map((s, idx) => (
                    <span key={idx} className="px-3 py-1.5 rounded-lg bg-[#B6844F]/10 text-[#B6844F] border border-[#B6844F]/20 font-mono text-xs font-medium">
                      {s.name} ({s.category})
                    </span>
                  ))}
                  {uploadedResume.technologies.map((t, idx) => (
                    <span key={idx} className="px-3 py-1.5 rounded-lg glass-card text-[#57534E] border border-[rgba(181,155,122,0.18)] font-mono text-xs font-medium">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Weak Areas Identified by Resume Agent */}
              {uploadedResume.weakAreas && uploadedResume.weakAreas.length > 0 && (
                <div className="bg-[#DC2626]/10 border border-[#DC2626]/20 p-4 rounded-2xl space-y-2">
                  <p className="font-semibold text-[#DC2626] flex items-center gap-2 text-sm font-heading">
                    <AlertTriangle className="w-4 h-4" /> Identified Skill Gap & Growth Areas
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[#57534E] text-xs">
                    {uploadedResume.weakAreas.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Next Step CTA */}
              <button
                id="resume-continue-to-setup-btn"
                onClick={() => onNavigate('setup')}
                className="w-full py-3.5 rounded-xl gradient-primary hover:shadow-warm-lg text-white font-semibold text-sm shadow-warm transition-all flex items-center justify-center gap-2.5 mt-3 font-heading"
              >
                <span>Continue to Interview Setup</span>
                <ArrowRight className="w-5 h-5" />
              </button>

            </div>
          ) : (
            <div className="py-16 text-center text-[#A8A29E] space-y-3">
              <FileText className="w-12 h-12 mx-auto text-[#CFA56A]" />
              <p className="text-sm font-mono text-[#57534E]">No resume analyzed yet.</p>
              <p className="text-xs text-[#A8A29E]">Paste text or click "Analyze Resume with Agent" to begin.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default UploadResumePage;
