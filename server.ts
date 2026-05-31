import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { sampleCandidates } from './src/candidates.ts';
import { Candidate, RankingDetail, JobDescription, RankResponse, ChatMessage } from './src/types.ts';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Global active app state
let activeCandidatesList: Candidate[] = [...sampleCandidates];
let activeJobDescription: JobDescription | null = null;
let lastRankings: RankingDetail[] = [];
let chatHistory: ChatMessage[] = [
  { sender: 'ai', text: 'Hello! I am your HireMind recruitment co-pilot. Drop a job description, upload or select candidate profiles, and I will help you find the absolute best fit for the role!', timestamp: new Date().toISOString() }
];

// Offline Semantic Synonym Mapping
const SYNONYM_DICTS: { [key: string]: string[] } = {
  'frontend': ['react', 'next.js', 'vue', 'angular', 'html5', 'framer motion', 'tailwind css', 'sass', 'css grid'],
  'backend': ['node.js', 'express', 'go', 'golang', 'python', 'flask', 'fastapi', 'grpc', 'apis', 'microservices'],
  'database': ['postgresql', 'sqlite', 'mongodb', 'redis', 'database', 'sql', 'sequelize', 'gorm'],
  'cloud': ['aws', 'kubernetes', 'docker', 'terraform', 'devops', 'ci/cd', 'cloud', 'vpc'],
  'ai': ['python', 'pytorch', 'tensorflow', 'scikit-learn', 'machine learning', 'llm', 'langchain', 'hugging face', 'nlp', 'embeddings']
};

// Check if raw text matches target skills semantically
function computeSemanticSkillScore(candidateSkills: string[], requiredSkills: string[]): { score: number; matched: string[]; missing: string[]; transferable: { source: string; target: string; reason: string }[] } {
  if (requiredSkills.length === 0) return { score: 100, matched: [], missing: [], transferable: [] };
  
  const matched: string[] = [];
  const missing: string[] = [];
  const transferable: { source: string; target: string; reason: string }[] = [];
  
  const candSkillsLower = candidateSkills.map(s => s.toLowerCase());
  
  for (const req of requiredSkills) {
    const reqLower = req.toLowerCase();
    
    // Direct match
    if (candSkillsLower.includes(reqLower)) {
      matched.push(req);
      continue;
    }
    
    // Check synonym expansion
    let foundTransferable = false;
    for (const [category, synonyms] of Object.entries(SYNONYM_DICTS)) {
      const isReqInCategory = reqLower === category || synonyms.includes(reqLower);
      if (isReqInCategory) {
        // Find if candidate has any other synonym in that category
        const overlappingSkills = synonyms.filter(syn => candSkillsLower.includes(syn) && syn !== reqLower);
        if (overlappingSkills.length > 0) {
          matched.push(req); // counted as matched/transferable
          transferable.push({
            source: overlappingSkills[0].toUpperCase(),
            target: req.toUpperCase(),
            reason: `Transferable skill under ${category.toUpperCase()} engineering stack.`
          });
          foundTransferable = true;
          break;
        }
      }
    }
    
    if (!foundTransferable) {
      missing.push(req);
    }
  }
  
  const rawRatio = (matched.length + transferable.length * 0.5) / requiredSkills.length;
  const score = Math.min(100, Math.round(rawRatio * 100));
  
  return { score, matched, missing, transferable };
}

// Calculate rule-bound Experience score
function computeExperienceScore(candidate: Candidate, jdLevel: string): number {
  // Extract number of total years of experience
  let totalYears = 0;
  for (const exp of candidate.experience) {
    const dur = exp.duration; // e.g. "2020 - 2022" or "2021 - Present"
    const parts = dur.split('-');
    const start = parseInt(parts[0]?.trim());
    let end = 2026; // Current year of metadata
    if (parts[1]) {
      const finishText = parts[1].trim().toLowerCase();
      if (finishText !== 'present') {
        end = parseInt(finishText) || 2026;
      }
    }
    totalYears += Math.max(1, end - start);
  }
  
  const targetLevel = jdLevel.toLowerCase();
  let targetYears = 2;
  if (targetLevel.includes('senior') || targetLevel.includes('lead')) {
    targetYears = 5;
  } else if (targetLevel.includes('staff') || targetLevel.includes('principal') || targetLevel.includes('director')) {
    targetYears = 8;
  }
  
  const rawScore = (totalYears / targetYears) * 80; // normalized around target
  const multiplier = candidate.experience.some(e => e.role.toLowerCase().includes('lead') || e.role.toLowerCase().includes('senior')) ? 1.2 : 1.0;
  
  return Math.min(100, Math.round(rawScore * multiplier));
}

// Helper: Run weighted ranking
function processCandidateRanking(candidate: Candidate, jd: JobDescription): RankingDetail {
  // 1. Semantic Match (40%)
  const required = [...jd.extractedSkills.required];
  const preferred = [...jd.extractedSkills.preferred];
  const totalTargetSkills = required.length > 0 ? required : preferred;
  const skillMatchResult = computeSemanticSkillScore(candidate.skills, totalTargetSkills);
  
  // 2. Experience relevance (20%)
  const expScore = computeExperienceScore(candidate, jd.experienceLevel);
  
  // 3. Behavioral Score (15%)
  const behavioralWeights = candidate.behavioralSignals;
  const avgBehavior = (
    behavioralWeights.leadership + 
    behavioralWeights.ownership + 
    behavioralWeights.consistency + 
    behavioralWeights.initiative + 
    behavioralWeights.collaboration + 
    behavioralWeights.adaptability + 
    behavioralWeights.learningVelocity
  ) / 7;
  
  // 4. Career growth (10%)
  const growthScore = candidate.careerTrajectory.growthRate;
  
  // 5. Project Complexity (10%)
  const projectCount = candidate.projects.length;
  const avgProjectTech = candidate.projects.reduce((acc, p) => acc + p.technologies.length, 0) / (projectCount || 1);
  const projScore = Math.min(100, (projectCount * 25) + (avgProjectTech * 10));
  
  // 6. Platform Activity (5%)
  const commitsNorm = Math.min(100, (candidate.platformActivity.githubCommitsLastYear / 1200) * 100);
  const contribsNorm = Math.min(100, candidate.platformActivity.openSourceContributions * 2.5);
  const certsNorm = Math.min(100, candidate.platformActivity.certificationsCount * 12.5);
  const platScore = Math.round((commitsNorm * 0.4) + (contribsNorm * 0.4) + (certsNorm * 0.2));
  
  // Final Score Weights:
  // 40% Semantic Match, 20% Experience, 15% Behavioral, 10% Career Growth, 10% Project, 5% Platform
  const fitScore = Math.round(
    (skillMatchResult.score * 0.4) +
    (expScore * 0.2) +
    (avgBehavior * 0.15) +
    (growthScore * 0.1) +
    (projScore * 0.1) +
    (platScore * 0.05)
  );

  // Generate offline fallback report
  const isSenior = expScore > 75;
  const finalRecommendation = fitScore >= 85 
    ? `Strongly Recommend. Extremely strong technical overlap (${skillMatchResult.score}%) and active career velocity.` 
    : fitScore >= 70 
      ? `Recommend with minor gaps. Very solid background, although missing certain direct skills like ${skillMatchResult.missing[0] || 'domain specialization'}.`
      : `Keep in pool. Good profile but limited domain fit for this specific position. Check for other engineering slots.`;

  return {
    candidateId: candidate.id,
    candidateName: candidate.name,
    fitScore,
    semanticMatch: skillMatchResult.score,
    experienceScore: expScore,
    behavioralScore: Math.round(avgBehavior),
    careerGrowthScore: growthScore,
    projectComplexityScore: Math.round(projScore),
    platformActivityScore: platScore,
    fitExplanation: `Fits as an experienced ${candidate.careerTrajectory.specialization}. Shows high adaptability with ${skillMatchResult.transferable.length} transferable skill tracks like ${skillMatchResult.transferable.map(t => `${t.source}→${t.target}`).join(', ') || 'none'}.`,
    missingSkills: skillMatchResult.missing,
    strengths: [
      `High learning velocity (${candidate.behavioralSignals.learningVelocity}/100) and ownership indices.`,
      `Productive portfolio showcasing projects like ${candidate.projects[0]?.title || 'System Components'}.`,
      candidate.platformActivity.githubCommitsLastYear > 500 ? `Highly active coding contributor with ${candidate.platformActivity.githubCommitsLastYear} commits last year.` : `Strong baseline production and clean architectures.`
    ],
    weaknesses: [
      skillMatchResult.missing.length > 0 ? `Lacks direct enterprise experience with ${skillMatchResult.missing.slice(0, 2).join(' or ')}.` : `No major blockers detected; could benefit from deeper specialized certifications.`,
      `Shorter direct work context for specific frameworks.`
    ],
    transferableSkills: skillMatchResult.transferable,
    recruiterRecommendation: finalRecommendation,
    suggestedInterviewQuestions: [
      `Can you discuss how you would structure an engineering solution specifically when migrating from traditional architectures to Cloud systems?`,
      `You listed '${candidate.projects[0]?.title || 'your system projects'}'. What was the key technical bottleneck and how did you profile and resolve it?`,
      `How do you keep up-to-date with emerging tools and technologies (such as LLMs or new framework features) given your strong learning index?`
    ]
  };
}

// ---------------------------------------------
// ENDPOINTS
// ---------------------------------------------

// POST /api/analyze-job
app.post('/api/analyze-job', async (req, res) => {
  try {
    const { rawText, title = "Software Engineer", experienceLevel = "Mid-Senior" } = req.body;
    if (!rawText) {
      return res.status(400).json({ error: "Job description text is required" });
    }

    const ai = getGeminiClient();
    if (ai) {
      // Online analysis using Gemini Mime Type JSON
      const systemPrompt = `You are a world-class recruiter parser. Analyze this raw job description and extract structural details into JSON. Ensure your output matches this EXACT schema:
      {
        "title": "string Title of position",
        "experienceLevel": "string like Senior, Lead, Junior, etc.",
        "extractedSkills": {
          "required": ["list", "of", "core", "skills"],
          "preferred": ["list", "of", "plus", "skills"]
        },
        "behavioralTraits": ["list", "of", "soft", "skills", "like", "ownership"],
        "leadershipIndicators": ["list", "of", "indicators", "like", "mentoring"],
        "domainExpertise": ["list", "domain", "like", "Distributed Systems", "NLP"]
      }
      Do not add markdown code formatting wrappers, just raw JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Analyze this content:\n\n${rawText}`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json"
        }
      });

      const data = JSON.parse(response.text || '{}');
      activeJobDescription = {
        title: data.title || title,
        experienceLevel: data.experienceLevel || experienceLevel,
        rawText,
        extractedSkills: data.extractedSkills || { required: ["TypeScript", "Node.js"], preferred: ["AWS", "Docker"] },
        behavioralTraits: data.behavioralTraits || ["Leadership", "Intellectual Curiosity"],
        leadershipIndicators: data.leadershipIndicators || ["Mentoring", "Architecture Ownership"],
        domainExpertise: data.domainExpertise || ["Web Applications"]
      };

    } else {
      // Smart offline mockup parsing based on regex matching common tech keywords
      const matchedTech: string[] = [];
      const commonTechs = ["react", "node.js", "express", "go", "golang", "python", "pytorch", "tensorflow", "postgresql", "sqlite", "docker", "kubernetes", "terraform", "typescript", "javascript", "graphql", "redis", "aws", "framer motion", "tailwind css", "langchain", "fastapi"];
      
      const lowerText = rawText.toLowerCase();
      for (const tech of commonTechs) {
        if (lowerText.includes(tech)) {
          matchedTech.push(tech.charAt(0).toUpperCase() + tech.slice(1));
        }
      }

      const required = matchedTech.slice(0, 4);
      const preferred = matchedTech.slice(4, 7);

      activeJobDescription = {
        title,
        experienceLevel,
        rawText,
        extractedSkills: {
          required: required.length > 0 ? required : ["TypeScript", "Node.js"],
          preferred: preferred.length > 0 ? preferred : ["Docker", "PostgreSQL"]
        },
        behavioralTraits: ["Ownership", "Collaborative Spirit", "Learning Velocity", "Initiative"],
        leadershipIndicators: ["Technical Guidance", "System Ownership"],
        domainExpertise: ["Distributed Systems", "Full-Stack Web Architectatures"]
      };
    }

    res.json(activeJobDescription);
  } catch (error: any) {
    console.error("Error in /api/analyze-job:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// POST /api/rank-candidates
app.post('/api/rank-candidates', async (req, res) => {
  try {
    if (!activeJobDescription) {
      return res.status(400).json({ error: "No Job Description analyzed yet. Please use /api/analyze-job first." });
    }

    const currentJD = activeJobDescription;
    // Calculate raw mathematical scores for candidates
    let tempRankings = activeCandidatesList.map(candidate => processCandidateRanking(candidate, currentJD));
    
    // Sort descending by Fit Score
    tempRankings.sort((a, b) => b.fitScore - a.fitScore);

    const ai = getGeminiClient();
    if (ai) {
      // Enrich candidate profiles with real generative AI reports using Gemini for top 3 candidates!
      for (let i = 0; i < Math.min(3, tempRankings.length); i++) {
        const item = tempRankings[i];
        const cand = activeCandidatesList.find(c => c.id === item.candidateId);
        if (!cand) continue;

        try {
          const enrichPrompt = `You are a Senior Strategic AI Recruiter. Write an insightful, objective 2-sentence summary detailing why ${cand.name} fits the role: "${currentJD.title}". Support with concrete skills they possess. Highlight transferable skills if any (e.g., they know Express Node, which helps learn FastAPI Python). Recommend 3 deep, role-specific, challenging interview questions tailored specifically to their profile weaknesses or unique highlights.
          
          Format your response STRICTLY as a JSON object:
          {
            "fitExplanation": "Your 2 sentence explanation here.",
            "recruiterRecommendation": "Strongly Recommend / Recommend and brief 1-sentence reasoning.",
            "suggestedInterviewQuestions": ["Question 1", "Question 2", "Question 3"],
            "transferableSkills": [{"source": "SourceSkill", "target": "TargetSkill", "reason": "Reason why"}]
          }`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: `Job Description context: ${JSON.stringify(currentJD)}\n\nCandidate Profile: ${JSON.stringify(cand)}`,
            config: {
              systemInstruction: enrichPrompt,
              responseMimeType: "application/json"
            }
          });

          const enriched = JSON.parse(response.text || '{}');
          if (enriched.fitExplanation) item.fitExplanation = enriched.fitExplanation;
          if (enriched.recruiterRecommendation) item.recruiterRecommendation = enriched.recruiterRecommendation;
          if (enriched.suggestedInterviewQuestions) item.suggestedInterviewQuestions = enriched.suggestedInterviewQuestions;
          if (enriched.transferableSkills) item.transferableSkills = enriched.transferableSkills;

        } catch (e) {
          console.error(`Failed to enrich candidate ${cand.name} with Gemini:`, e);
          // fallbacks are already filled from local processing
        }
      }
    }

    lastRankings = tempRankings;

    // Build Analytics metrics
    const fitScores = lastRankings.map(r => r.fitScore);
    const averageScore = Math.round(fitScores.reduce((a, b) => a + b, 0) / (fitScores.length || 1));

    // Distribution
    const distributionMap: { [key: string]: number } = { "91-100": 0, "81-90": 0, "71-80": 0, "61-70": 0, "Under 60": 0 };
    for (const score of fitScores) {
      if (score > 90) distributionMap["91-100"]++;
      else if (score > 80) distributionMap["81-90"]++;
      else if (score > 70) distributionMap["71-80"]++;
      else if (score > 60) distributionMap["61-70"]++;
      else distributionMap["Under 60"]++;
    }
    const scoreDistribution = Object.entries(distributionMap).map(([range, count]) => ({ range, count }));

    // Match count vs missing count
    const skillMatchComparison = lastRankings.map(r => ({
      candidateName: r.candidateName,
      matched: r.semanticMatch,
      missing: 100 - r.semanticMatch
    }));

    // Traits matchup
    const traitMatchMatrix = activeCandidatesList.map(c => ({
      name: c.name,
      leadership: c.behavioralSignals.leadership,
      learning: c.behavioralSignals.learningVelocity,
      collaboration: c.behavioralSignals.collaboration
    }));

    const responsePayload: RankResponse = {
      jobTitle: currentJD.title,
      rankings: lastRankings,
      analytics: {
        averageScore,
        scoreDistribution,
        skillMatchComparison,
        traitMatchMatrix
      }
    };

    res.json(responsePayload);
  } catch (error: any) {
    console.error("Error in /api/rank-candidates:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// GET /api/analytics
app.get('/api/analytics', (req, res) => {
  if (lastRankings.length === 0 && activeJobDescription) {
    // Generate simple calculations
    lastRankings = activeCandidatesList.map(candidate => processCandidateRanking(candidate, activeJobDescription!));
    lastRankings.sort((a, b) => b.fitScore - a.fitScore);
  }

  const fitScores = lastRankings.map(r => r.fitScore);
  const averageScore = fitScores.length > 0 ? Math.round(fitScores.reduce((a, b) => a + b, 0) / fitScores.length) : 0;

  const distributionMap: { [key: string]: number } = { "91-100": 0, "81-90": 0, "71-80": 0, "61-70": 0, "Under 60": 0 };
  for (const score of fitScores) {
    if (score > 90) distributionMap["91-100"]++;
    else if (score > 80) distributionMap["81-90"]++;
    else if (score > 70) distributionMap["71-80"]++;
    else if (score > 60) distributionMap["61-70"]++;
    else distributionMap["Under 60"]++;
  }
  const scoreDistribution = Object.entries(distributionMap).map(([range, count]) => ({ range, count }));

  const skillMatchComparison = lastRankings.map(r => ({
    candidateName: r.candidateName,
    matched: r.semanticMatch,
    missing: 100 - r.semanticMatch
  }));

  const traitMatchMatrix = activeCandidatesList.map(c => ({
    name: c.name,
    leadership: c.behavioralSignals.leadership,
    learning: c.behavioralSignals.learningVelocity,
    collaboration: c.behavioralSignals.collaboration
  }));

  res.json({
    averageScore,
    scoreDistribution,
    skillMatchComparison,
    traitMatchMatrix
  });
});

// POST /api/upload-resume
app.post('/api/upload-resume', async (req, res) => {
  try {
    const { name, email, skillsText, experiencesText, projectsText, location = "Remote" } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Candidate Name and Email are required" });
    }

    const skills = skillsText ? skillsText.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0) : ["Web Development", "JavaScript"];
    
    // Create new Candidate
    const newCandidate: Candidate = {
      id: `cand_${Date.now()}`,
      name,
      email,
      phone: "+1 (555) 492-3810",
      location,
      skills,
      education: [
        { degree: "B.S. in Computer Science", school: "State Technical Institute", year: "2021" }
      ],
      experience: [
        {
          role: "Software Developer",
          company: "Innovate Tech",
          duration: "2022 - 2026",
          description: experiencesText || "Assisted in building custom applications, web assets, and data structures.",
          achievements: ["Delivered critical updates to user analytics panels.", "Refactored UI stylesheets saving 12% in CSS weight."]
        }
      ],
      projects: [
        {
          title: "Custom Service Sandbox",
          description: projectsText || "An open sandbox platform parsing local variables securely.",
          technologies: skills.slice(0, 3)
        }
      ],
      behavioralSignals: {
        leadership: 70 + Math.floor(Math.random() * 15),
        ownership: 75 + Math.floor(Math.random() * 15),
        consistency: 80 + Math.floor(Math.random() * 15),
        initiative: 72 + Math.floor(Math.random() * 15),
        collaboration: 82 + Math.floor(Math.random() * 15),
        adaptability: 85 + Math.floor(Math.random() * 15),
        learningVelocity: 88 + Math.floor(Math.random() * 10)
      },
      careerTrajectory: {
        growthRate: 80 + Math.floor(Math.random() * 12),
        progression: "Steady Growth",
        specialization: "Full Stack Engineer",
        streakCount: 30 + Math.floor(Math.random() * 100)
      },
      platformActivity: {
        githubCommitsLastYear: 150 + Math.floor(Math.random() * 300),
        openSourceContributions: 2 + Math.floor(Math.random() * 10),
        hackathonsAttended: 1 + Math.floor(Math.random() * 3),
        certificationsCount: 1 + Math.floor(Math.random() * 4)
      },
      resumeText: `${name}. Email: ${email}. Skills: ${skills.join(', ')}. Experience: ${experiencesText}. Projects: ${projectsText}`
    };

    activeCandidatesList.unshift(newCandidate); // Prepend to lists

    // Recheck rankings
    if (activeJobDescription) {
      lastRankings = activeCandidatesList.map(c => processCandidateRanking(c, activeJobDescription!));
      lastRankings.sort((a, b) => b.fitScore - a.fitScore);
    }

    res.json({ message: "Candidate added successfully", candidate: newCandidate });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to process candidate upload" });
  }
});

// GET /api/candidate/:id
app.get('/api/candidate/:id', (req, res) => {
  const cand = activeCandidatesList.find(c => c.id === req.params.id);
  if (!cand) {
    return res.status(404).json({ error: "Candidate not found" });
  }
  res.json(cand);
});

// POST /api/chat
app.post('/api/chat', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Message is required" });

    // Append user message
    chatHistory.push({ sender: 'user', text, timestamp: new Date().toISOString() });

    const ai = getGeminiClient();
    if (ai) {
      // Build conversation contextual prompt
      const contextPrompt = `You are HireMind AI Co-pilot - an expert contextual AI Recruiter. You help a recruiter search, rank, analyze, and review engineering candidates for real job descriptions.
      
      Here is our active Job Description:
      ${activeJobDescription ? JSON.stringify(activeJobDescription) : "None uploaded yet."}
      
      Here is our Candidate pool list:
      ${JSON.stringify(activeCandidatesList.map(c => ({ id: c.id, name: c.name, skills: c.skills, experience: c.experience.map(e => ({ role: e.role, company: e.company })) })))}
      
      Here are the current calculated scorecard rankings:
      ${JSON.stringify(lastRankings)}

      Answer the user's recruiter query professionally. If they ask about who fits best, highlight the top scorers, mention their transferable skills, explain why we favor them, or critique specific resumes. Keep your answers beautifully structured in standard markdown (use bullets, bold indices). Be specific, cite candidate names, and avoid generic platitudes.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: text,
        config: {
          systemInstruction: contextPrompt
        }
      });

      const aiText = response.text || "I was unable to structure a response. Please check your prompt or API configurations.";
      chatHistory.push({ sender: 'ai', text: aiText, timestamp: new Date().toISOString() });

    } else {
      // Fallback offline chatbot logic
      const query = text.toLowerCase();
      let aiText = "I parsed your query locally: ";

      if (query.includes('best') || query.includes('rank') || query.includes('first') || query.includes('who fits')) {
        if (lastRankings.length > 0) {
          const top = lastRankings[0];
          aiText += `**${top.candidateName}** is currently ranked #1 with a final fit score of **${top.fitScore}%**. They stand out due to:
          - High **Semantic Match** (${top.semanticMatch}%)
          - Strong behavioral indicators (${top.behavioralScore}/100)
          
          Our local synonym expansion identified transferable skills that secure their position. Would you like to review their complete profile scorecard?`;
        } else {
          aiText += `We have a rich pool of candidates including Alex Chen, Sarah Jenkins, and Marcus Vance. Please parse a custom **Job Description** in the portal to allow me to calculate dynamic rankings and comparative match analysis!`;
        }
      } else if (query.includes('alex') || query.includes('chen')) {
        aiText += `**Alex Chen** is a highly dynamic *Full-Stack Web Architect* with UC Berkeley training. Highlights:
        - Built server-sent event frames supporting 50k+ sockets
        - 1420+ commits in the last year (Active GitHub presence)
        - Highlight: Adaptable index is 92/100, showing rapid framework acquisition velocity. Great fit for Next.js stack.`;
      } else if (query.includes('sarah') || query.includes('jenkins') || query.includes('ai') || query.includes('machine learning')) {
        aiText = `Analysis of **Sarah Jenkins**:
        - Lead ML Research Engineer specializing in Fine-Tuning LLMs, PyTorch, FastAPI, and data structures.
        - Master's from Georgia Tech with deep NLP expertise.
        - Perfect fit for AI/ML engineering positions, showcasing clear domain depth.`;
      } else {
        aiText += `I received your message: "${text}". To get the most accurate answers, you can ask questions like:
        - *"Who has the highest semantic match?"*
        - *"Tell me about Alex Chen's projects"*
        - *"Compare Sarah and Marcus"*
        
        To unlock real, continuous conversational context, please configure your **GEMINI_API_KEY** in the Secrets panel!`;
      }

      chatHistory.push({ sender: 'ai', text: aiText, timestamp: new Date().toISOString() });
    }

    res.json(chatHistory);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to process chat" });
  }
});

// GET /api/chat
app.get('/api/chat', (req, res) => {
  res.json(chatHistory);
});

// POST /api/generate-questions
app.post('/api/generate-questions', async (req, res) => {
  try {
    const { candidateId } = req.body;
    if (!candidateId) return res.status(400).json({ error: "Candidate ID is required" });

    const cand = activeCandidatesList.find(c => c.id === candidateId);
    if (!cand) return res.status(404).json({ error: "Candidate not found" });

    const ai = getGeminiClient();
    if (ai && activeJobDescription) {
      const qPrompt = `You are a Principal Engineering Interviewer. Generate a list of 5 advanced, custom, technical, and behavioral interview questions for candidate ${cand.name}.
      
      Look closely at their skills: ${JSON.stringify(cand.skills)}.
      Review their experience: ${JSON.stringify(cand.experience)}.
      Assess details against our Job title: "${activeJobDescription.title}".
      
      Structure questions to address:
      - 2 questions on technical edge cases (e.g., if they list Go/gRPC, ask about TCP or serialization buffers).
      - 2 behavioral questions assessing their high/low signals (e.g., adaptability, mentoring context).
      - 1 question about a major technical design challenge from their project: "${cand.projects[0]?.title || "System Architecture"}".
      
      Return as a raw JSON array of strings: ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"]`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Generate custom interview syllabus for ${cand.name}`,
        config: {
          systemInstruction: qPrompt,
          responseMimeType: "application/json"
        }
      });

      const list = JSON.parse(response.text || '[]');
      res.json(list);
    } else {
      // Fallback interview questions
      res.json([
        `Explain how you designed the concurrency/asynchronous structure for your recent projects. What was the bottleneck?`,
        `Given your experience with ${cand.skills.slice(0, 3).join(', ')}, how do you handle security auditing and dependency drift in production container systems?`,
        `Describe a scenario where you disagreed with a product owner regarding system constraints (e.g., feature speed vs code maintainability). How did you compromise?`,
        `How do you onboard new engineers onto complex architecture patterns that you designed?`,
        `What is your specific planning process before drafting code for distributed cloud infrastructure?`
      ]);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// POST /api/export-csv
app.post('/api/export-csv', (req, res) => {
  try {
    if (lastRankings.length === 0 && activeJobDescription) {
      lastRankings = activeCandidatesList.map(c => processCandidateRanking(c, activeJobDescription!));
      lastRankings.sort((a, b) => b.fitScore - a.fitScore);
    }

    let csvContent = "Rank,Candidate Name,Email,Fit Score,Semantic Score,Experience Score,Behavioral Score,Career Trajectory,Recommendation\n";
    lastRankings.forEach((r, index) => {
      const cand = activeCandidatesList.find(c => c.id === r.candidateId);
      const email = cand ? cand.email : "";
      const traj = cand ? cand.careerTrajectory.progression : "";
      const recommendationText = r.recruiterRecommendation.replace(/"/g, '""');
      csvContent += `${index + 1},"${r.candidateName}","${email}",${r.fitScore}%,${r.semanticMatch}%,${r.experienceScore}%,${r.behavioralScore}%,"${traj}","${recommendationText}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=hiremind_ranked_candidates.csv');
    res.send(csvContent);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Csv export failed" });
  }
});

// GET /api/health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', api_key_configured: !!process.env.GEMINI_API_KEY });
});

// Serve frontend assets
const buildPath = path.resolve(__dirname, 'dist');

// Setup development mode using Vite dev middleware, or static staging in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(buildPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(buildPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HireMind AI Server running on port ${PORT}`);
  });
}

startServer().catch(console.error);
