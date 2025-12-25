export interface CandidateInput {
  id: string;
  name: string;
  text: string; // Extracted text or raw input
  fileData?: {
    mimeType: string;
    data: string; // base64
  };
}

export interface AnalysisResult {
  matchScore: number;
  summary: string;
  strengths: string[];
  risks: string[];
  hiringSignals: string[];
  outreachDraft: string;
  trinityScores: {
    technical: number;
    devOpsMindset: number;
    growthMindset: number;
  };
}

export interface CandidateProfile extends CandidateInput {
  status: 'pending' | 'analyzing' | 'complete' | 'error';
  analysis?: AnalysisResult;
  personaApplied: string;
  timestamp: number;
  notes?: CandidateNote[];
  communicationHistory?: CommunicationEntry[];
  interviewStage?: InterviewStage;
  tags?: string[];
  source?: string;
  salary?: SalaryInfo;
  location?: string;
  avatar?: string;
  email?: string;
  phone?: string;
}

export enum Persona {
  DEVOPS = 'DevOps Engineer',
  CLOUD = 'Cloud Engineer',
  PLATFORM = 'Platform Engineer',
  SCRUM = 'Scrum Coach',
  SOFTWARE = 'Software Engineer',
  STUDENT = 'Student / Graduate'
}

export const SKILL_OPTIONS = [
  'Azure', 'AWS', 'Kubernetes', 'Terraform', 'Python', 
  '.NET', 'Java', 'CI/CD', 'DevOps mindset', 'Docker', 
  'Ansible', 'Linux', 'Microservices', 'GitOps'
];

export interface CandidateNote {
  id: string;
  content: string;
  author: string;
  timestamp: number;
  type: 'general' | 'interview' | 'assessment' | 'reference';
}

export interface CommunicationEntry {
  id: string;
  type: 'email' | 'phone' | 'meeting' | 'other';
  direction: 'inbound' | 'outbound';
  subject?: string;
  content: string;
  timestamp: number;
  author?: string;
}

export enum InterviewStage {
  SCREENING = 'Screening',
  TECHNICAL = 'Technical Interview',
  TEAM_INTERVIEW = 'Team Interview',
  FINAL = 'Final Round',
  OFFER = 'Offer Stage',
  HIRED = 'Hired',
  REJECTED = 'Rejected'
}

export interface SalaryInfo {
  current?: number;
  expected?: number;
  currency?: string;
}

export interface FilterOptions {
  status?: string[];
  minScore?: number;
  maxScore?: number;
  persona?: string[];
  skills?: string[];
  dateRange?: {
    start: number;
    end: number;
  };
  tags?: string[];
  location?: string;
}

export interface AnalyticsData {
  totalCandidates: number;
  averageTrinityScore: {
    technical: number;
    devOpsMindset: number;
    growthMindset: number;
  };
  statusDistribution: Record<string, number>;
  personaDistribution: Record<string, number>;
  timeToHire: number;
  sourceEffectiveness: Record<string, number>;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'recruiter' | 'interviewer' | 'viewer';
  avatar?: string;
}

export interface Comment {
  id: string;
  candidateId: string;
  userId: string;
  content: string;
  timestamp: number;
  parentCommentId?: string;
  resolved: boolean;
}
