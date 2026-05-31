export interface Education {
  degree: string;
  school: string;
  year: string;
}

export interface WorkExperience {
  role: string;
  company: string;
  duration: string;
  description: string;
  achievements: string[];
}

export interface Project {
  title: string;
  description: string;
  technologies: string[];
  link?: string;
}

export interface BehavioralSignals {
  leadership: number;     // 0-100
  ownership: number;      // 0-100
  consistency: number;    // 0-100
  initiative: number;     // 0-100
  collaboration: number;  // 0-100
  adaptability: number;   // 0-100
  learningVelocity: number; // 0-100
}

export interface CareerTrajectory {
  growthRate: number;      // 0-100
  progression: 'Rapid Ascent' | 'Steady Growth' | 'Stable' | 'Stagnant';
  specialization: string;
  streakCount: number;
}

export interface PlatformActivity {
  githubCommitsLastYear: number;
  openSourceContributions: number;
  hackathonsAttended: number;
  certificationsCount: number;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location: string;
  skills: string[];
  education: Education[];
  experience: WorkExperience[];
  projects: Project[];
  behavioralSignals: BehavioralSignals;
  careerTrajectory: CareerTrajectory;
  platformActivity: PlatformActivity;
  resumeText?: string;
}

export interface JobDescription {
  title: string;
  department?: string;
  experienceLevel: string;
  rawText: string;
  extractedSkills: {
    required: string[];
    preferred: string[];
  };
  behavioralTraits: string[];
  leadershipIndicators: string[];
  domainExpertise: string[];
  communicationRequirements?: string;
}

export interface RankingDetail {
  candidateId: string;
  candidateName: string;
  fitScore: number;          // Weighted final score
  semanticMatch: number;      // 40%
  experienceScore: number;    // 20%
  behavioralScore: number;    // 15%
  careerGrowthScore: number;  // 10%
  projectComplexityScore: number; // 10%
  platformActivityScore: number; // 5%
  
  // Explainable AI details
  fitExplanation: string;
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  transferableSkills: { source: string; target: string; reason: string }[];
  recruiterRecommendation: string;
  suggestedInterviewQuestions: string[];
}

export interface RankResponse {
  jobTitle: string;
  rankings: RankingDetail[];
  analytics: {
    averageScore: number;
    scoreDistribution: { range: string; count: number }[];
    skillMatchComparison: { candidateName: string; matched: number; missing: number }[];
    traitMatchMatrix: { name: string; leadership: number; learning: number; collaboration: number }[];
  };
}

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
