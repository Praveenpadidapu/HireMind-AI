import React, { useState, useEffect, useRef } from 'react';
import { 
  Briefcase, 
  UploadCloud, 
  UserPlus, 
  Search, 
  Award, 
  Sparkles, 
  TrendingUp, 
  UserCheck, 
  BrainCircuit, 
  X, 
  MessageSquare, 
  Download, 
  CheckCircle, 
  AlertCircle, 
  GitBranch, 
  Activity, 
  FileText, 
  ChevronRight, 
  Trash2, 
  Loader2,
  ChevronDown,
  Plus,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar,
  LineChart,
  Line,
  Cell
} from 'recharts';
import { Candidate, RankingDetail, JobDescription, RankResponse, ChatMessage } from './types.ts';

// Preset JD templates to let the recruiter start instantly
const JD_TEMPLATES = [
  {
    title: "Senior Full-Stack Web Architect",
    level: "Senior",
    text: `Looking for a Senior Full-Stack Engineer with 5+ years of experience.
Must have deep expertise in building modular web projects.
Required Tech: TypeScript, React, Node.js, and PostgreSQL containerized databases.
Preferred: Tailwind CSS, Docker cloud containers, Redis memory caching layers, GraphQL.
Soft skills: Strong technical ownership, system scalability leadership, and mentoring junior engineers.`
  },
  {
    title: "Lead Machine Learning Research Engineer",
    level: "Lead",
    text: `Synthetix AI is hiring a Lead ML Engineer to spearhead fine-tuning strategies.
Required: Python, PyTorch, FastAPI, Hugging Face, Transformers library, and PostgreSQL database vectors.
Preferred: LangChain, LLM quantizations, LoRA, FAISS vector search, and custom embeddings.
Must demonstrate strong analytical mindset, deep math modeling, and research initiative.`
  },
  {
    title: "Staff Cloud DevOps & Infrastructure Lead",
    level: "Staff",
    text: `Seeking a Staff Platform / DevOps Architect to automate elastic high-volume AWS cloud infrastructure.
Required: Go (Golang), Kubernetes, Docker, Terraform cloud scripts, AWS networking, and relational database monitoring.
Preferred: Prometheus, Grafana, gRPC, Apache Kafka streaming pipelines.
Looking for indicators of rapid incident response initiative, infrastructure auto-heal ownership, and collaborative communication.`
  }
];

export default function App() {
  // General active state variables
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  
  const [jdTitle, setJdTitle] = useState(JD_TEMPLATES[0].title);
  const [jdLevel, setJdLevel] = useState(JD_TEMPLATES[0].level);
  const [jdRawText, setJdRawText] = useState(JD_TEMPLATES[0].text);
  
  const [analyzedJD, setAnalyzedJD] = useState<JobDescription | null>(null);
  const [analyzingJD, setAnalyzingJD] = useState(false);
  
  const [rankings, setRankings] = useState<RankingDetail[]>([]);
  const [rankingInProgress, setRankingInProgress] = useState(false);
  
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedCandidateDetails, setSelectedCandidateDetails] = useState<Candidate | null>(null);
  const [selectedCandidateRanking, setSelectedCandidateRanking] = useState<RankingDetail | null>(null);
  
  // Analytics State
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  
  // Chat Co-pilot state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  
  // Create Candidate state
  const [newCandName, setNewCandName] = useState("");
  const [newCandEmail, setNewCandEmail] = useState("");
  const [newCandLocation, setNewCandLocation] = useState("Remote");
  const [newCandSkills, setNewCandSkills] = useState("");
  const [newCandExp, setNewCandExp] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [addingCandidate, setAddingCandidate] = useState(false);

  // Search filter and score filter
  const [searchQuery, setSearchQuery] = useState("");
  const [minFitScore, setMinFitScore] = useState(0);

  // Shortlisted Candidates (IDs pegged in local state memory)
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [recruiterNotes, setRecruiterNotes] = useState<{ [key: string]: string }>({});
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNoteText, setTempNoteText] = useState("");

  const chatBottomRef = useRef<HTMLDivElement>(null);

  // 1. Initial State Fetching
  useEffect(() => {
    fetchCandidates();
    fetchChatHistory();
    // Default system boots with immediate analysis of first JD
    onAnalyzePreset(0);
  }, []);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const fetchCandidates = async () => {
    try {
      setLoadingCandidates(true);
      // Fetch initial array from candidate list of server
      const res = await fetch('/api/candidate/cand_1');
      if (res.ok) {
        // Candidates pool is accessible. We bootstrap from candidates.ts
        const p1 = await (await fetch('/api/candidate/cand_1')).json();
        const p2 = await (await fetch('/api/candidate/cand_2')).json();
        const p3 = await (await fetch('/api/candidate/cand_3')).json();
        const p4 = await (await fetch('/api/candidate/cand_4')).json();
        const p5 = await (await fetch('/api/candidate/cand_5')).json();
        const p6 = await (await fetch('/api/candidate/cand_6')).json();
        setCandidates([p1, p2, p3, p4, p5, p6]);
      } else {
        // Fallback or retrieve from metadata
        setCandidates([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCandidates(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const res = await fetch('/api/chat');
      if (res.ok) {
        const history = await res.json();
        setChatMessages(history);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Preset switch
  const onPresetSelect = (idx: number) => {
    const tmpl = JD_TEMPLATES[idx];
    setJdTitle(tmpl.title);
    setJdLevel(tmpl.level);
    setJdRawText(tmpl.text);
    onAnalyzePreset(idx);
  };

  const onAnalyzePreset = async (idx: number) => {
    try {
      setAnalyzingJD(true);
      const tmpl = JD_TEMPLATES[idx];
      const res = await fetch('/api/analyze-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rawText: tmpl.text,
          title: tmpl.title,
          experienceLevel: tmpl.level
        })
      });
      if (res.ok) {
        const jd = await res.json();
        setAnalyzedJD(jd);
        // Automatically trigger subsequent candidate ranking calculations for the new position!
        onCalculateRankings(jd);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingJD(false);
    }
  };

  // Custom JD submission Click handler
  const handleAnalyzeCustomJD = async () => {
    if (!jdRawText.trim()) return;
    try {
      setAnalyzingJD(true);
      const res = await fetch('/api/analyze-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: jdRawText,
          title: jdTitle,
          experienceLevel: jdLevel
        })
      });
      if (res.ok) {
        const jd = await res.json();
        setAnalyzedJD(jd);
        onCalculateRankings(jd);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingJD(false);
    }
  };

  // 2. Candidate Matching & Score Ranking Request
  const onCalculateRankings = async (targetJD: JobDescription) => {
    try {
      setRankingInProgress(true);
      const res = await fetch('/api/rank-candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data: RankResponse = await res.json();
        setRankings(data.rankings);
        setAnalyticsData(data.analytics);
        
        // Default highlight the number one match candidate detail workspace!
        if (data.rankings.length > 0) {
          handleSelectCandidate(data.rankings[0].candidateId, data.rankings[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRankingInProgress(false);
    }
  };

  // Highlights a candidate, queries details from DB
  const handleSelectCandidate = async (candId: string, rankingItem: RankingDetail) => {
    setSelectedCandidateId(candId);
    setSelectedCandidateRanking(rankingItem);
    try {
      const res = await fetch(`/api/candidate/${candId}`);
      if (res.ok) {
        const detailObj = await res.json();
        setSelectedCandidateDetails(detailObj);
        
        // Prep potential reviewer note
        if (recruiterNotes[candId]) {
          setTempNoteText(recruiterNotes[candId]);
        } else {
          setTempNoteText("");
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Chat message submission
  const handleSendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    
    const userText = chatInput;
    setChatInput("");
    setChatLoading(true);

    // optimistically add user text
    setChatMessages(prev => [...prev, {
      sender: 'user',
      text: userText,
      timestamp: new Date().toISOString()
    }]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userText })
      });
      if (res.ok) {
        const updatedHistory = await res.json();
        setChatMessages(updatedHistory);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  // Send Preset quick prompt
  const handleQuickChatPrompt = async (prompt: string) => {
    setChatInput(prompt);
    // Submit
    // We delay slightly to trigger rendering state smoothly
    setTimeout(() => {
      const btn = document.getElementById('chat-submit-btn');
      if (btn) btn.click();
    }, 50);
  };

  // Custom Interview syllabus generation
  const handleRegenerateQuestions = async (cId: string) => {
    if (!selectedCandidateRanking) return;
    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: cId })
      });
      if (res.ok) {
        const customQs = await res.json();
        setSelectedCandidateRanking(prev => prev ? {
          ...prev,
          suggestedInterviewQuestions: customQs
        } : null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add custom Candidate input
  const handleAddCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCandName || !newCandEmail) return;

    try {
      setAddingCandidate(true);
      const res = await fetch('/api/upload-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCandName,
          email: newCandEmail,
          location: newCandLocation,
          skillsText: newCandSkills,
          experiencesText: newCandExp
        })
      });

      if (res.ok) {
        setNewCandName("");
        setNewCandEmail("");
        setNewCandSkills("");
        setNewCandExp("");
        setShowAddForm(false);
        
        // Refresh our pool state
        await fetchCandidates();
        
        // Recalculates match ranks with the brand new candidate
        if (analyzedJD) {
          onCalculateRankings(analyzedJD);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingCandidate(false);
    }
  };

  // Recruiter list pinning action (Shortlist togglers)
  const toggleShortlist = (candId: string) => {
    setShortlistedIds(prev => 
      prev.includes(candId) 
        ? prev.filter(id => id !== candId)
        : [...prev, candId]
    );
  };

  const handleSaveNotes = (candId: string) => {
    setRecruiterNotes(prev => ({
      ...prev,
      [candId]: tempNoteText
    }));
    setEditingNotesId(null);
  };

  // Export Spreadsheet helper
  const handleExportCSV = () => {
    window.open('/api/export-csv', '_blank');
  };

  // Filter candidates strictly based on query and score limits
  const filteredRankings = rankings.filter(r => {
    const candObj = candidates.find(c => c.id === r.candidateId);
    const matchesSearch = r.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (candObj?.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ?? false);
    const matchesScore = r.fitScore >= minFitScore;
    return matchesSearch && matchesScore;
  });

  return (
    <div className="min-h-screen text-slate-100 bg-slate-950 flex flex-col antialiased">
      {/* 1. Futuristic Header */}
      <header className="border-b border-sky-950 bg-slate-900/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-40" id="app-header">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-tr from-cyan-500 to-fuchsia-600 p-2.5 rounded-xl shadow-lg shadow-cyan-500/10">
            <BrainCircuit className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-indigo-200 to-fuchsia-400 bg-clip-text text-transparent">
              HIREMIND AI
            </h1>
            <p className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest -mt-1 font-semibold">
              Context-Aware Candidate Intelligence Staging
            </p>
          </div>
        </div>

        {/* Sync Indicator panel */}
        <div className="flex items-center space-x-6">
          <div className="hidden sm:flex items-center space-x-2 text-xs font-mono text-slate-400 bg-slate-950/60 px-3 py-1.5 rounded-md border border-slate-800">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-300">GEMINI CLOUD ENGAGED</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-800/40 hover:border-cyan-400 text-xs font-medium px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer"
              id="add-candidate-btn"
            >
              <UserPlus className="w-4 h-4" />
              <span>Ingest Profile</span>
            </button>
            
            <button
              onClick={handleExportCSV}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition-all shadow-md shadow-cyan-500/10 cursor-pointer"
              id="export-csv-btn"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </header>

      {/* Profile Ingestion Drawer modal / Panel block if toggled */}
      {showAddForm && (
        <div className="p-6 bg-slate-900 border-b border-sky-950 transition-all animate-in fade-in slide-in-from-top duration-300" id="add-candidate-form">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <UploadCloud className="w-5 h-5 text-cyan-400" />
                <h3 className="font-extrabold text-slate-200">Ingest New Candidate Profile</h3>
              </div>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-slate-100 p-1 rounded-full hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddCandidateSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Candidate Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Liam Martinez"
                  value={newCandName} 
                  onChange={(e) => setNewCandName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Address *</label>
                <input 
                  type="email" 
                  required
                  placeholder="e.g. liam.martinez@cloudweb.com"
                  value={newCandEmail} 
                  onChange={(e) => setNewCandEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Skills (comma-separated list) *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Python, Django, AWS, Kubernetes, Docker, PostgreSQL, REST APIs"
                  value={newCandSkills} 
                  onChange={(e) => setNewCandSkills(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Professional Experience Highlights (Resume / Text)</label>
                <textarea 
                  rows={2}
                  placeholder="Paste brief career summary or key project context..."
                  value={newCandExp} 
                  onChange={(e) => setNewCandExp(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="md:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={addingCandidate}
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold px-6 py-2.5 rounded-lg flex items-center space-x-1 shadow-md shadow-cyan-500/15 disabled:opacity-50"
                >
                  {addingCandidate ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Ingesting Resume...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Assemble Profile Staging</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MAIN SYSTEM BODY */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 p-5 max-w-[1800px] w-full mx-auto overflow-hidden">
        
        {/* LEFT COLUMN: Job description tuning panel, pool, chatbot (xl:col-span-3) */}
        <section className="xl:col-span-4 flex flex-col space-y-4 overflow-y-auto">
          
          {/* A. Job description intelligence input panel */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col space-y-3" id="jd-panel">
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-2.5">
              <div className="flex items-center space-x-1.5">
                <Briefcase className="w-4.5 h-4.5 text-cyan-400" />
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200">
                  Target Role Description
                </h2>
              </div>
              <span className="text-[10px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-800/40 px-2 py-0.5 rounded-full">
                AI Extraction Staged
              </span>
            </div>

            {/* Template selections */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Load Position Template</label>
              <div className="grid grid-cols-3 gap-1.5">
                {JD_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    onClick={() => onPresetSelect(idx)}
                    className={`text-[10px] font-semibold px-2 py-2 rounded-lg border transition-all truncate text-center cursor-pointer ${
                      jdTitle === tmpl.title 
                        ? 'bg-slate-900 border-cyan-400 text-cyan-400 shadow-sm shadow-cyan-500/10' 
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    {tmpl.title.split(' ').slice(-2).join(' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual input */}
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Custom Title</label>
                  <input 
                    type="text"
                    value={jdTitle}
                    onChange={(e) => setJdTitle(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Target Tenure</label>
                  <select 
                    value={jdLevel} 
                    onChange={(e) => setJdLevel(e.target.value)}
                    className="w-full text-xs bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Junior">Junior (1-3y)</option>
                    <option value="Mid">Mid (3-5y)</option>
                    <option value="Senior">Senior (5-8y)</option>
                    <option value="Lead">Lead (8y+)</option>
                    <option value="Staff">Staff</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Core Requirements Text</label>
                <textarea
                  rows={4}
                  value={jdRawText}
                  onChange={(e) => setJdRawText(e.target.value)}
                  className="w-full text-xs font-mono bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-slate-300 focus:outline-none focus:border-cyan-500 leading-relaxed resize-none"
                  placeholder="Paste skills, qualifications, certifications, required profiles..."
                />
              </div>

              <button
                onClick={handleAnalyzeCustomJD}
                disabled={analyzingJD}
                className="w-full bg-slate-900 border border-cyan-800/40 hover:border-cyan-400 text-cyan-400 text-xs font-bold py-2 rounded-lg flex items-center justify-center space-x-1.5 hover:bg-slate-800 transition-all cursor-pointer"
                id="parse-position-btn"
              >
                {analyzingJD ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>Extracting JD with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Compile AI Recruitment Spec</span>
                  </>
                )}
              </button>
            </div>

            {/* C. Model Extraction Details Summary card */}
            {analyzedJD && (
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col space-y-2">
                <div className="text-[10px] text-cyan-400 font-mono flex items-center space-x-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>EXTRACTED RECRUITMENT SPECIFICATION</span>
                </div>
                
                <h4 className="text-xs font-extrabold text-slate-100">{analyzedJD.title} ({analyzedJD.experienceLevel})</h4>

                <div className="grid grid-cols-2 gap-2 text-[10px] py-1">
                  <div>
                    <span className="block font-bold text-slate-400 uppercase tracking-widest text-[9px] mb-0.5">Required Skills:</span>
                    <div className="flex flex-wrap gap-1">
                      {analyzedJD.extractedSkills.required.slice(0, 4).map((tech, i) => (
                        <span key={i} className="bg-cyan-950/60 text-cyan-300 border border-cyan-900/60 px-1.5 py-0.5 rounded text-[9px]">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="block font-bold text-slate-400 uppercase tracking-widest text-[9px] mb-0.5">Preferred Skills:</span>
                    <div className="flex flex-wrap gap-1">
                      {analyzedJD.extractedSkills.preferred.slice(0, 4).map((tech, i) => (
                        <span key={i} className="bg-fuchsia-950/60 text-fuchsia-300 border border-fuchsia-900/60 px-1.5 py-0.5 rounded text-[9px]">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {analyzedJD.domainExpertise && analyzedJD.domainExpertise.length > 0 && (
                  <div className="text-[10px] text-zinc-400 bg-slate-900/40 p-1.5 rounded border border-slate-800/40 leading-relaxed">
                    <strong className="text-slate-300 uppercase text-[9px]">Domain Focus:</strong> {analyzedJD.domainExpertise.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* B. Recruiter Conversational Chatbot Assistant widget */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col h-[380px] min-h-[380px] relative" id="chat-panel">
            <div className="flex items-center space-x-1.5 border-b border-slate-800/65 pb-2 mb-2">
              <MessageSquare className="w-4.5 h-4.5 text-fuchsia-400" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200">
                Co-Pilot Conversational Intelligence
              </h2>
            </div>

            {/* Quick Prompts list */}
            <div className="flex flex-wrap gap-1 mb-2">
              <button 
                onClick={() => handleQuickChatPrompt("Who fits best for this job role?")}
                className="text-[9px] font-medium bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 px-2 py-1 rounded-md cursor-pointer transition-all"
              >
                Who fits best?
              </button>
              <button 
                onClick={() => handleQuickChatPrompt("Compare Sarah Jenkins first vs Alex Chen")}
                className="text-[9px] font-medium bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 px-2 py-1 rounded-md cursor-pointer transition-all"
              >
                Compare Alex & Sarah
              </button>
              <button 
                onClick={() => handleQuickChatPrompt("Tell me who has the high adaptability index")}
                className="text-[9px] font-medium bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 px-2 py-1 rounded-md cursor-pointer transition-all"
              >
                Best Adaptability?
              </button>
            </div>

            {/* Messages box list */}
            <div className="flex-1 overflow-y-auto space-y-2 px-1 mb-2">
              {chatMessages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`p-2 rounded-xl text-xs leading-relaxed max-w-[85%] ${
                    msg.sender === 'user' 
                      ? 'bg-slate-800 text-white ml-auto border border-zinc-700/45' 
                      : 'bg-slate-950/80 text-zinc-300 border border-slate-900'
                  }`}
                >
                  {/* Handle formatting for markdown bold lists nicely */}
                  <span className="whitespace-pre-wrap break-words inline-block">
                    {msg.text.split('\n').map((line, k) => (
                      <span key={k} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
              {chatLoading && (
                <div className="bg-slate-950/80 text-cyan-400 text-xs p-2 rounded-xl flex items-center space-x-1 border border-slate-900 max-w-[80%]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="font-semibold">Co-pilot reasoning...</span>
                </div>
              )}
              <div ref={chatBottomRef}></div>
            </div>

            {/* Form */}
            <form onSubmit={handleSendChatMessage} className="flex space-x-1.5 mt-auto">
              <input 
                type="text"
                placeholder="Ask model about fit, strengths, custom requirements..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 text-xs bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-200 focus:outline-none focus:border-fuchsia-500"
              />
              <button
                type="submit"
                id="chat-submit-btn"
                disabled={chatLoading}
                className="bg-fuchsia-600 hover:bg-fuchsia-500 text-slate-950 px-3 py-2 rounded-lg font-bold text-xs"
              >
                Send
              </button>
            </form>
          </div>

        </section>

        {/* MIDDLE COLUMN: Candidates ranking and list table (xl:col-span-5) */}
        <section className="xl:col-span-8 flex flex-col space-y-4">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            {/* MATCHES TABLE & LIST (lg:col-span-7) */}
            <div className="lg:col-span-7 glass-panel rounded-2xl p-4 flex flex-col space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/60 pb-3 gap-2">
                <div className="flex items-center space-x-1.5">
                  <GitBranch className="w-4.5 h-4.5 text-cyan-400 animate-spin-slow" />
                  <div>
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200">
                      Smart Match Candidates Pool
                    </h2>
                    <p className="text-[10px] text-zinc-400 font-mono">
                      RANKED BY SECURE HYBRID ENGAGILITY RATINGS
                    </p>
                  </div>
                </div>

                <div className="flex items-center bg-slate-950/80 px-2.5 py-1 rounded-lg border border-slate-800">
                  <Search className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
                  <input 
                    type="text" 
                    placeholder="Search candidate/skill..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent text-[11px] text-slate-200 focus:outline-none w-32 focus:w-40 transition-all font-medium"
                  />
                </div>
              </div>

              {/* Min score Filter */}
              <div className="flex items-center justify-between bg-slate-950/40 p-2 rounded-lg border border-slate-800/40 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Min Fit Score Filter:
                </span>
                <div className="flex items-center space-x-3">
                  <input 
                    type="range" 
                    min="0" 
                    max="90" 
                    value={minFitScore} 
                    onChange={(e) => setMinFitScore(parseInt(e.target.value))}
                    className="w-24 accentuate-cyan cursor-pointer h-1"
                  />
                  <span className="font-mono font-bold text-cyan-400 select-none w-6 text-right">
                    {minFitScore}%
                  </span>
                </div>
              </div>

              {/* Rankings List wrapper */}
              <div className="flex-1 overflow-y-auto max-h-[500px] space-y-2.5 pr-0.5">
                {rankingInProgress || loadingCandidates ? (
                  <div className="h-44 flex flex-col items-center justify-center space-y-2">
                    <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
                    <span className="text-xs text-zinc-400 uppercase font-mono">Calibrating Semantic scoring weights...</span>
                  </div>
                ) : filteredRankings.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center p-6 text-center text-zinc-500 bg-slate-950/20 border border-slate-800/40 border-dashed rounded-xl">
                    <AlertCircle className="w-8 h-8 text-neutral-600 mb-2" />
                    <span className="text-xs uppercase font-extrabold text-neutral-400">No candidates match filters</span>
                    <span className="text-[10px] text-neutral-600 mt-1">Lower the minimum score limit or check your search keywords</span>
                  </div>
                ) : (
                  filteredRankings.map((r, i) => {
                    const isSelected = selectedCandidateId === r.candidateId;
                    const candData = candidates.find(c => c.id === r.candidateId);
                    const isShortlisted = shortlistedIds.includes(r.candidateId);

                    return (
                      <div 
                        key={r.candidateId}
                        onClick={() => handleSelectCandidate(r.candidateId, r)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col space-y-2 relative ${
                          isSelected 
                            ? 'bg-slate-900 border-cyan-500/70 shadow-md shadow-cyan-500/5' 
                            : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/40'
                        }`}
                      >
                        {/* Rating Badge */}
                        <div className="absolute right-4.5 top-4.5 flex items-center space-x-2">
                          <div className="text-right">
                            <div className="text-xs font-black font-mono text-cyan-400 bg-cyan-950/30 border border-cyan-800/40 px-1.5 py-0.5 rounded">
                              {r.fitScore}% FIT
                            </div>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3">
                          <div className={`px-2 py-1 rounded-lg text-xs font-mono font-black border flex items-center justify-center ${
                            i === 0 
                              ? 'bg-amber-950/20 text-amber-400 border-amber-900/60' 
                              : i === 1 
                                ? 'bg-slate-800 text-slate-300 border-slate-700' 
                                : 'bg-slate-950 text-slate-400 border-slate-900'
                          }`}>
                            # {i + 1}
                          </div>

                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="text-xs font-extrabold text-slate-100">{r.candidateName}</h3>
                              {isShortlisted && (
                                <span className="bg-emerald-950 text-emerald-400 text-[8px] font-mono border border-emerald-900 px-1 rounded-sm uppercase tracking-widest font-black">
                                  SHORTLISTED
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-zinc-400 font-medium">
                              {candData?.careerTrajectory.specialization || "Engineering professional"}
                            </p>
                          </div>
                        </div>

                        {/* Attribute score bars */}
                        <div className="grid grid-cols-4 gap-2 text-[9px] pt-1 border-t border-slate-900">
                          <div>
                            <span className="text-zinc-500 font-bold block uppercase tracking-wider">Semantic Match</span>
                            <span className="font-mono font-extrabold text-slate-300">{r.semanticMatch}%</span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block font-bold uppercase tracking-wider">Experience</span>
                            <span className="font-mono font-semibold text-slate-300">{r.experienceScore}%</span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block font-bold uppercase tracking-wider">Behavioral</span>
                            <span className="font-mono font-semibold text-slate-300">{r.behavioralScore}/100</span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block font-bold uppercase tracking-wider">Growth Spurt</span>
                            <span className="font-mono font-semibold text-slate-300">{r.careerGrowthScore}%</span>
                          </div>
                        </div>

                        {/* Top skills list */}
                        <div className="flex flex-wrap gap-1 pt-1">
                          {candData?.skills.slice(0, 5).map((sk, k) => (
                            <span key={k} className="text-[8px] font-bold bg-slate-950 text-slate-400 border border-slate-800/40 px-1 py-0.2 rounded">
                              {sk}
                            </span>
                          ))}
                          {candData && candData.skills.length > 5 && (
                            <span className="text-[8px] text-zinc-500 font-bold px-1 py-0.2">
                              +{candData.skills.length - 5} more
                            </span>
                          )}
                        </div>

                        {/* Recruiter Notes summary if pinned */}
                        {recruiterNotes[r.candidateId] && (
                          <div className="bg-slate-950/80 p-2 rounded border border-cyan-950/40 text-[9px] text-cyan-300 italic flex items-start space-x-1 mt-1">
                            <span>"</span>
                            <span>{recruiterNotes[r.candidateId]}</span>
                            <span>"</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* ANALYTICS CHARTS WIDGETS (lg:col-span-5) */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              
              {/* Chart 1: Score distribution */}
              <div className="glass-panel rounded-2xl p-4 flex flex-col h-[280px]">
                <div className="flex items-center space-x-1 pb-1.5 border-b border-slate-800/60 mb-2">
                  <Award className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
                    Candidate Score Distribution
                  </h3>
                </div>

                <div className="flex-1 w-full text-[10px]">
                  {analyticsData ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData.scoreDistribution}>
                        <XAxis dataKey="range" stroke="#94a3b8" fontSize={9} />
                        <YAxis stroke="#94a3b8" fontSize={9} allowDecimals={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: 10 }} />
                        <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]}>
                          {analyticsData.scoreDistribution.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : index === 1 ? '#06b6d4' : '#a855f7'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">Calculate rankings to plot graph</div>
                  )}
                </div>
              </div>

              {/* Chart 2: Behavioral Grid comparisons */}
              <div className="glass-panel rounded-2xl p-4 flex flex-col h-[280px]">
                <div className="flex items-center space-x-1 pb-1.5 border-b border-slate-800/60 mb-2">
                  <Activity className="w-4 h-4 text-fuchsia-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
                    Behavioral Index Matchup Matrix
                  </h3>
                </div>

                <div className="flex-1 w-full text-[10px]">
                  {analyticsData ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analyticsData.traitMatchMatrix}>
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={8} />
                        <YAxis stroke="#94a3b8" fontSize={9} domain={[50, 100]} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: 10 }} />
                        <Legend wrapperStyle={{ fontSize: 9 }} />
                        <Line type="monotone" dataKey="leadership" stroke="#a855f7" name="Leadership" strokeWidth={1.5} activeDot={{ r: 4 }} />
                        <Line type="monotone" dataKey="learning" stroke="#06b6d4" name="Learning Velocity" strokeWidth={1.5} />
                        <Line type="monotone" dataKey="collaboration" stroke="#10b981" name="Collaboration" strokeWidth={1.5} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">Plotting index signals...</div>
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* ACTIVE SELECTED CANDIDATE WORKSPACE INTELLIGENCE REPORT */}
          {selectedCandidateDetails && selectedCandidateRanking && (
            <div className="glass-panel rounded-2xl p-4.5 flex flex-col space-y-4 border-t-2 border-t-cyan-500 animate-in fade-in duration-300">
              
              {/* Candidate Info card Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800/70 pb-3 gap-3">
                <div className="flex items-start space-x-3">
                  <div className="bg-gradient-to-tr from-cyan-950 to-indigo-950/40 p-3 rounded-2xl border border-cyan-800/50">
                    <Award className="w-6 h-6 text-cyan-400" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-sm font-black text-slate-50">{selectedCandidateDetails.name}</h2>
                      <span className="text-[10px] text-zinc-400 font-medium">({selectedCandidateDetails.location})</span>
                    </div>
                    
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      Email Contact: <span className="text-cyan-400">{selectedCandidateDetails.email}</span>
                    </p>
                  </div>
                </div>

                {/* Score meters */}
                <div className="flex items-center space-x-3 bg-slate-950/70 border border-slate-800 px-3.5 py-1.5 rounded-xl">
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider font-extrabold text-zinc-500">Hybrid AI Score</span>
                    <span className="text-base font-black font-mono text-cyan-400">{selectedCandidateRanking.fitScore}%</span>
                  </div>
                  <div className="w-1 border-r border-slate-800 h-8"></div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider font-extrabold text-zinc-500 font-mono">Streak count</span>
                    <span className="text-base font-black font-mono text-fuchsia-400">{selectedCandidateDetails.careerTrajectory.streakCount} Flame</span>
                  </div>

                  <div className="flex items-center pl-2">
                    <button
                      onClick={() => toggleShortlist(selectedCandidateDetails.id)}
                      className={`text-xs px-3 py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${
                        shortlistedIds.includes(selectedCandidateDetails.id)
                          ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {shortlistedIds.includes(selectedCandidateDetails.id) ? 'Shortlisted ✓' : 'Pin to Shortlist'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Inside Layout grids */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Visualizer segment 1: Strengths & weaknesses detail lists */}
                <div className="space-y-3.5">
                  
                  {/* Qualitative AI Summary */}
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                    <span className="text-[9px] uppercase tracking-wider font-black font-mono text-cyan-400 flex items-center mb-1">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                      Qualitative Recruiter Fit Summary
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      "{selectedCandidateRanking.fitExplanation}"
                    </p>
                  </div>

                  {/* Transferable Skills Map matrix flow */}
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 flex flex-col space-y-1.5">
                    <span className="text-[9px] uppercase tracking-wider font-black font-mono text-indigo-400 flex items-center">
                      <GitBranch className="w-3.5 h-3.5 mr-1" />
                      Inferred Transferable Skills Mapping (Indirect Match)
                    </span>
                    
                    {selectedCandidateRanking.transferableSkills && selectedCandidateRanking.transferableSkills.length > 0 ? (
                      <div className="space-y-1.5 pt-1">
                        {selectedCandidateRanking.transferableSkills.map((trObj, k) => (
                          <div key={k} className="flex items-center justify-between text-[10px] bg-slate-900/60 p-2 rounded border border-slate-800/30">
                            <span className="bg-indigo-950 text-indigo-300 px-1 rounded uppercase font-extrabold">{trObj.source}</span>
                            <ChevronRight className="w-3 h-3 text-slate-600" />
                            <span className="bg-cyan-950 text-cyan-300 px-1 rounded uppercase font-extrabold">{trObj.target}</span>
                            <span className="text-[9px] text-zinc-500 font-medium italic">{trObj.reason}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] text-zinc-500 italic">No indirect transferable tags were mapped — candidates technical experience directly complies with parsed requirements.</span>
                    )}
                  </div>

                  {/* Strengths check */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-emerald-950/10 p-3.5 rounded-xl border border-emerald-900/30">
                      <span className="text-[9px] font-black uppercase text-emerald-400 tracking-wider block mb-1.5">Aesthetic Strengths</span>
                      <ul className="space-y-1">
                        {selectedCandidateRanking.strengths.slice(0, 3).map((st, i) => (
                          <li key={i} className="text-[10px] text-zinc-300 flex items-start space-x-1 leading-relaxed">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{st}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-rose-950/10 p-3.5 rounded-xl border border-rose-900/30">
                      <span className="text-[9px] font-black uppercase text-rose-400 tracking-wider block mb-1.5">Extracted/Missing Gaps</span>
                      <ul className="space-y-1">
                        {selectedCandidateRanking.missingSkills && selectedCandidateRanking.missingSkills.length > 0 ? (
                          selectedCandidateRanking.missingSkills.map((sk, i) => (
                            <li key={i} className="text-[10px] text-zinc-300 flex items-start space-x-1">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                              <span>Missing <strong>{sk}</strong> direct requirement tag</span>
                            </li>
                          ))
                        ) : (
                          <li className="text-[10px] text-zinc-400 italic">Fully meets candidate skill baseline requirements</li>
                        )}
                        {selectedCandidateRanking.weaknesses.slice(0, 1).map((wk, i) => (
                          <li key={i} className="text-[10px] text-zinc-400 flex items-start space-x-1 italic mt-1 leading-relaxed">
                            <span>* {wk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>

                {/* Visualizer segment 2: AI generated tailored interview questions */}
                <div className="space-y-3.5 flex flex-col">
                  
                  {/* Custom Interview syllabus questions section */}
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 flex-1 flex flex-col space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
                      <span className="text-[9px] uppercase tracking-wider font-black font-mono text-amber-500">
                        Auto-Generated Tailored Interview Syllabus (Explainable Verification)
                      </span>
                      <button 
                        onClick={() => handleRegenerateQuestions(selectedCandidateDetails.id)}
                        className="text-[9px] font-extrabold text-amber-400 bg-amber-950/30 hover:bg-amber-950/70 border border-amber-900/50 px-2 py-0.5 rounded cursor-pointer transition-all"
                      >
                        Roll Setup Questions
                      </button>
                    </div>

                    <div className="space-y-2 pt-1 flex-1 overflow-y-auto">
                      {selectedCandidateRanking.suggestedInterviewQuestions && selectedCandidateRanking.suggestedInterviewQuestions.map((qText, key) => (
                        <div key={key} className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/50 flex space-x-2 text-[10px] leading-relaxed">
                          <span className="font-mono font-black text-amber-500 bg-amber-950/20 w-4 h-4 rounded-full flex items-center justify-center shrink-0">
                            {key + 1}
                          </span>
                          <span className="text-zinc-300 font-medium">"{qText}"</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recruiter Custom Notes Textbox block */}
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 flex flex-col space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-wider font-black font-mono text-slate-400">
                        Recruiter Notebook and Pipeline Comments
                      </span>
                      {editingNotesId !== selectedCandidateDetails.id ? (
                        <button
                          onClick={() => {
                            setEditingNotesId(selectedCandidateDetails.id);
                            setTempNoteText(recruiterNotes[selectedCandidateDetails.id] || "");
                          }}
                          className="text-[9px] font-semibold text-cyan-400 cursor-pointer"
                        >
                          Edit Comment
                        </button>
                      ) : (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleSaveNotes(selectedCandidateDetails.id)}
                            className="text-[9px] font-bold text-emerald-400 cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingNotesId(null)}
                            className="text-[9px] font-semibold text-zinc-500 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    {editingNotesId === selectedCandidateDetails.id ? (
                      <textarea
                        rows={2}
                        value={tempNoteText}
                        onChange={(e) => setTempNoteText(e.target.value)}
                        className="w-full text-xs font-sans bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-cyan-500 resize-none"
                        placeholder="Append custom screening notes, initial phone screen observations..."
                      />
                    ) : (
                      <p className="text-xs text-slate-300 italic min-h-[30px] flex items-center">
                        {recruiterNotes[selectedCandidateDetails.id] 
                          ? `"${recruiterNotes[selectedCandidateDetails.id]}"`
                          : "No custom notes written for candidate yet. Type annotations to appear on candidate cards."
                        }
                      </p>
                    )}
                  </div>

                </div>

              </div>

            </div>
          )}

        </section>

      </div>

      {/* Cyber Footer Staging tag */}
      <footer className="border-t border-sky-950 py-3.5 px-6 bg-slate-950 text-center text-[10px] text-zinc-500 font-mono tracking-widest flex items-center justify-between">
        <span>HIREMIND AI CO-PILOT CORP © 2026. DIGITAL PLATFORM SECURED.</span>
        <span>CRAFTED SECURELY IN GOOGLE AI STUDIO ENDPOINT</span>
      </footer>
    </div>
  );
}
