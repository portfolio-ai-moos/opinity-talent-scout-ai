import { CandidateProfile } from '../types';

export interface ATSConfig {
  platform: 'greenhouse' | 'lever';
  apiKey: string;
  baseUrl: string;
}

export interface ATSCandidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  resume?: string;
  applications: ATSApplication[];
  tags: string[];
  source?: string;
}

export interface ATSApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  stage: string;
  appliedAt: string;
  lastActivityAt: string;
}

export class ATSIntegrationService {
  private config: ATSConfig | null = null;

  setConfig(config: ATSConfig) {
    this.config = config;
  }

  async testConnection(): Promise<boolean> {
    if (!this.config) throw new Error('ATS configuration not set');
    
    try {
      const response = await fetch(`${this.config.baseUrl}/api/v1/users/current`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.ok;
    } catch (error) {
      console.error('ATS connection test failed:', error);
      return false;
    }
  }

  async syncCandidates(): Promise<ATSCandidate[]> {
    if (!this.config) throw new Error('ATS configuration not set');

    try {
      const endpoint = this.config.platform === 'greenhouse' 
        ? '/api/v1/candidates'
        : '/v1/candidates';

      const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch candidates: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform based on platform
      if (this.config.platform === 'greenhouse') {
        return this.transformGreenhouseCandidates(data);
      } else {
        return this.transformLeverCandidates(data);
      }
    } catch (error) {
      console.error('Failed to sync candidates:', error);
      throw error;
    }
  }

  async pushCandidate(candidate: CandidateProfile, jobId?: string): Promise<string> {
    if (!this.config) throw new Error('ATS configuration not set');

    try {
      const payload = this.config.platform === 'greenhouse'
        ? this.formatGreenhouseCandidate(candidate, jobId)
        : this.formatLeverCandidate(candidate, jobId);

      const endpoint = this.config.platform === 'greenhouse'
        ? '/api/v1/candidates'
        : '/v1/candidates';

      const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Failed to push candidate: ${response.statusText}`);
      }

      const data = await response.json();
      return data.id || data.candidate?.id;
    } catch (error) {
      console.error('Failed to push candidate:', error);
      throw error;
    }
  }

  async updateCandidateStage(candidateId: string, stage: string, note?: string): Promise<void> {
    if (!this.config) throw new Error('ATS configuration not set');

    try {
      const payload = {
        stage,
        note: note || `Stage updated via Opinity Talent Scout`
      };

      const endpoint = this.config.platform === 'greenhouse'
        ? `/api/v1/candidates/${candidateId}`
        : `/v1/candidates/${candidateId}`;

      const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Failed to update candidate stage: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Failed to update candidate stage:', error);
      throw error;
    }
  }

  async getJobs(): Promise<any[]> {
    if (!this.config) throw new Error('ATS configuration not set');

    try {
      const endpoint = this.config.platform === 'greenhouse'
        ? '/api/v1/jobs?live=true'
        : '/v1/postings';

      const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch jobs: ${response.statusText}`);
      }

      const data = await response.json();
      return this.config.platform === 'greenhouse' ? data.jobs : data.data;
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      throw error;
    }
  }

  private transformGreenhouseCandidates(data: any): ATSCandidate[] {
    return data.map((candidate: any) => ({
      id: candidate.id,
      name: `${candidate.first_name} ${candidate.last_name}`,
      email: candidate.email,
      phone: candidate.phone,
      resume: candidate.resume?.url,
      applications: candidate.applications?.map((app: any) => ({
        id: app.id,
        jobId: app.job_id,
        jobTitle: app.jobs?.title,
        stage: app.current_stage?.name,
        appliedAt: app.applied_at,
        lastActivityAt: app.last_activity_at
      })) || [],
      tags: candidate.tags || [],
      source: candidate.source?.name
    }));
  }

  private transformLeverCandidates(data: any): ATSCandidate[] {
    return data.map((candidate: any) => ({
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,
      phone: candidate.phone,
      resume: candidate.resume,
      applications: candidate.applications?.map((app: any) => ({
        id: app.id,
        jobId: app.posting,
        jobTitle: app.postingText,
        stage: app.stage,
        appliedAt: app.createdAt,
        lastActivityAt: app.archived || app.createdAt
      })) || [],
      tags: candidate.tags || [],
      source: candidate.source
    }));
  }

  private formatGreenhouseCandidate(candidate: CandidateProfile, jobId?: string): any {
    const nameParts = candidate.name.split(' ');
    return {
      first_name: nameParts[0] || '',
      last_name: nameParts.slice(1).join(' ') || '',
      email: candidate.email || `${candidate.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      phone: candidate.phone,
      resume: candidate.fileData ? {
        content: candidate.fileData.data,
        filename: `${candidate.name.replace(/\s+/g, '_')}_resume.pdf`
      } : undefined,
      tags: candidate.tags,
      source: {
        name: candidate.source || 'Opinity Talent Scout'
      },
      applications: jobId ? [{
        job_id: jobId,
        stage: candidate.interviewStage || 'Application Review'
      }] : []
    };
  }

  private formatLeverCandidate(candidate: CandidateProfile, jobId?: string): any {
    return {
      name: candidate.name,
      email: candidate.email || `${candidate.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      phone: candidate.phone,
      resume: candidate.fileData?.data,
      tags: candidate.tags,
      source: candidate.source || 'Opinity Talent Scout',
      postings: jobId ? [jobId] : [],
      stage: candidate.interviewStage || 'new'
    };
  }

  // Utility method to convert ATS candidates to our format
  static atsToOpinityCandidate(atsCandidate: ATSCandidate): CandidateProfile {
    return {
      id: `ats-${atsCandidate.id}`,
      name: atsCandidate.name,
      text: atsCandidate.resume || `Candidate from ATS: ${atsCandidate.name}`,
      status: 'complete',
      personaApplied: 'Software Engineer', // Default
      timestamp: new Date(atsCandidate.applications[0]?.appliedAt || Date.now()).getTime(),
      tags: atsCandidate.tags,
      source: atsCandidate.source,
      location: '', // Would need to extract from ATS if available
      interviewStage: atsCandidate.applications[0]?.stage as any,
      communicationHistory: atsCandidate.applications.map(app => ({
        id: `ats-comm-${app.id}`,
        type: 'email' as const,
        direction: 'outbound' as const,
        subject: `Application for ${app.jobTitle}`,
        content: `Applied on ${new Date(app.appliedAt).toLocaleDateString()}`,
        timestamp: new Date(app.appliedAt).getTime(),
        author: 'ATS System'
      }))
    };
  }
}
