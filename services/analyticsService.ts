import { CandidateProfile, AnalyticsData } from '../types';

export interface AnalyticsMetrics {
  totalCandidates: number;
  analyzedCandidates: number;
  averageMatchScore: number;
  topPerformers: CandidateProfile[];
  personaDistribution: Record<string, number>;
  statusDistribution: Record<string, number>;
  skillFrequency: Record<string, number>;
  timelineData: Array<{
    date: string;
    candidates: number;
    averageScore: number;
  }>;
  funnelData: Array<{
    stage: string;
    count: number;
    percentage: number;
  }>;
}

export class AnalyticsService {
  static generateAnalytics(candidates: CandidateProfile[]): AnalyticsMetrics {
    const analyzedCandidates = candidates.filter(c => c.status === 'complete' && c.analysis);
    
    // Basic metrics
    const totalCandidates = candidates.length;
    const analyzedCount = analyzedCandidates.length;
    const averageMatchScore = analyzedCount > 0 
      ? analyzedCandidates.reduce((sum, c) => sum + (c.analysis?.matchScore || 0), 0) / analyzedCount
      : 0;

    // Top performers (top 10% by match score)
    const topPerformers = analyzedCandidates
      .sort((a, b) => (b.analysis?.matchScore || 0) - (a.analysis?.matchScore || 0))
      .slice(0, Math.max(1, Math.floor(analyzedCount * 0.1)));

    // Persona distribution
    const personaDistribution = candidates.reduce((acc, candidate) => {
      const persona = candidate.personaApplied || 'Unknown';
      acc[persona] = (acc[persona] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Status distribution
    const statusDistribution = candidates.reduce((acc, candidate) => {
      acc[candidate.status] = (acc[candidate.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Skill frequency analysis
    const skillFrequency = candidates.reduce((acc, candidate) => {
      // Extract skills from tags and analysis
      const allSkills = [
        ...(candidate.tags || []),
        ...(candidate.analysis?.strengths || []),
        ...(candidate.analysis?.risks || [])
      ];

      allSkills.forEach(skill => {
        // Extract individual skill keywords
        const keywords = this.extractSkillKeywords(skill);
        keywords.forEach(keyword => {
          if (keyword.length > 2) { // Filter out very short terms
            acc[keyword] = (acc[keyword] || 0) + 1;
          }
        });
      });

      return acc;
    }, {} as Record<string, number>);

    // Get top skills
    const sortedSkills = Object.entries(skillFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20);
    
    const topSkills = Object.fromEntries(sortedSkills);

    // Timeline data (last 30 days)
    const timelineData = this.generateTimelineData(candidates);

    // Funnel data (interview stages)
    const funnelData = this.generateFunnelData(candidates);

    return {
      totalCandidates,
      analyzedCandidates: analyzedCount,
      averageMatchScore,
      topPerformers,
      personaDistribution,
      statusDistribution,
      skillFrequency: topSkills,
      timelineData,
      funnelData
    };
  }

  private static extractSkillKeywords(text: string): string[] {
    // Common tech keywords to extract
    const techKeywords = [
      'javascript', 'typescript', 'react', 'vue', 'angular', 'node', 'python', 'java', 'c#', 'c++',
      'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'ansible', 'jenkins',
      'git', 'github', 'gitlab', 'ci/cd', 'devops', 'microservices', 'api', 'rest', 'graphql',
      'sql', 'nosql', 'mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch',
      'linux', 'ubuntu', 'windows', 'macos', 'bash', 'shell', 'powershell',
      'html', 'css', 'sass', 'webpack', 'vite', 'nextjs', 'express', 'django', 'flask',
      'machine learning', 'ai', 'data science', 'analytics', 'blockchain', 'iot'
    ];

    const keywords: string[] = [];
    const lowerText = text.toLowerCase();

    techKeywords.forEach(keyword => {
      if (lowerText.includes(keyword)) {
        keywords.push(keyword);
      }
    });

    // Also extract capitalized words that might be technologies
    const capitalizedWords = text.match(/\b[A-Z][a-z]+(?:[A-Z][a-z]+)*\b/g) || [];
    keywords.push(...capitalizedWords.map(word => word.toLowerCase()));

    return [...new Set(keywords)]; // Remove duplicates
  }

  private static generateTimelineData(candidates: CandidateProfile[]): Array<{
    date: string;
    candidates: number;
    averageScore: number;
  }> {
    const now = new Date();
    const timeline: Array<{ date: string; candidates: number; averageScore: number }> = [];

    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayCandidates = candidates.filter(c => {
        const candidateDate = new Date(c.timestamp).toISOString().split('T')[0];
        return candidateDate === dateStr;
      });

      const analyzedDayCandidates = dayCandidates.filter(c => c.analysis);
      const averageScore = analyzedDayCandidates.length > 0
        ? analyzedDayCandidates.reduce((sum, c) => sum + (c.analysis?.matchScore || 0), 0) / analyzedDayCandidates.length
        : 0;

      timeline.push({
        date: dateStr,
        candidates: dayCandidates.length,
        averageScore: Math.round(averageScore)
      });
    }

    return timeline;
  }

  private static generateFunnelData(candidates: CandidateProfile[]): Array<{
    stage: string;
    count: number;
    percentage: number;
  }> {
    const stages = [
      'Applied',
      'Screening',
      'Technical Interview',
      'System Design',
      'Final Interview',
      'Offer',
      'Hired'
    ];

    const stageCounts = stages.map(stage => {
      const count = candidates.filter(c => 
        c.interviewStage?.toLowerCase().includes(stage.toLowerCase()) ||
        (stage === 'Applied' && !c.interviewStage)
      ).length;

      return { stage, count };
    });

    const total = candidates.length || 1;

    return stageCounts.map(item => ({
      ...item,
      percentage: Math.round((item.count / total) * 100)
    }));
  }

  static generateInsights(metrics: AnalyticsMetrics): string[] {
    const insights: string[] = [];

    // Conversion rate insights
    const conversionRate = (metrics.analyzedCandidates / metrics.totalCandidates) * 100;
    if (conversionRate < 50) {
      insights.push(`Low analysis completion rate (${conversionRate.toFixed(1)}%). Consider reviewing the analysis workflow.`);
    }

    // Quality insights
    if (metrics.averageMatchScore < 60) {
      insights.push(`Average match score is low (${metrics.averageMatchScore.toFixed(1)}%). Consider refining job requirements or sourcing channels.`);
    } else if (metrics.averageMatchScore > 80) {
      insights.push(`High average match score (${metrics.averageMatchScore.toFixed(1)}%). Great job finding qualified candidates!`);
    }

    // Persona insights
    const topPersona = Object.entries(metrics.personaDistribution)
      .sort(([, a], [, b]) => b - a)[0];
    if (topPersona) {
      insights.push(`Most candidates are applying for ${topPersona[0]} (${topPersona[1]} candidates).`);
    }

    // Skill insights
    const topSkill = Object.entries(metrics.skillFrequency)[0];
    if (topSkill) {
      insights.push(`Most common skill: ${topSkill[0]} (mentioned in ${topSkill[1]} profiles).`);
    }

    // Funnel insights
    const biggestDrop = metrics.funnelData
      .slice(0, -1)
      .reduce((max, current, index) => {
        const drop = current.count - metrics.funnelData[index + 1].count;
        return drop > max.drop ? { stage: current.stage, drop } : max;
      }, { stage: '', drop: 0 });

    if (biggestDrop.drop > 0) {
      insights.push(`Biggest drop-off at ${biggestDrop.stage} stage (${biggestDrop.drop} candidates).`);
    }

    return insights;
  }
}
