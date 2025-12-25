import { CandidateProfile, FilterOptions } from '../types';

export class FilterService {
  static filterCandidates(candidates: CandidateProfile[], filters: FilterOptions, searchTerm: string = ''): CandidateProfile[] {
    return candidates.filter(candidate => {
      // Search term filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          candidate.name.toLowerCase().includes(searchLower) ||
          candidate.text.toLowerCase().includes(searchLower) ||
          candidate.location?.toLowerCase().includes(searchLower) ||
          candidate.source?.toLowerCase().includes(searchLower) ||
          candidate.tags?.some(tag => tag.toLowerCase().includes(searchLower)) ||
          candidate.notes?.some(note => note.content.toLowerCase().includes(searchLower)) ||
          candidate.communicationHistory?.some(comm => comm.content.toLowerCase().includes(searchLower)) ||
          candidate.analysis?.summary.toLowerCase().includes(searchLower) ||
          candidate.analysis?.strengths.some(strength => strength.toLowerCase().includes(searchLower)) ||
          candidate.analysis?.risks.some(risk => risk.toLowerCase().includes(searchLower));

        if (!matchesSearch) return false;
      }

      // Status filter
      if (filters.status && filters.status.length > 0) {
        if (!filters.status.includes(candidate.status)) return false;
      }

      // Score range filter
      if (filters.minScore !== undefined && candidate.analysis) {
        if (candidate.analysis.matchScore < filters.minScore) return false;
      }
      if (filters.maxScore !== undefined && candidate.analysis) {
        if (candidate.analysis.matchScore > filters.maxScore) return false;
      }

      // Persona filter
      if (filters.persona && filters.persona.length > 0) {
        if (!filters.persona.includes(candidate.personaApplied)) return false;
      }

      // Skills filter - check if candidate has any of the selected skills
      if (filters.skills && filters.skills.length > 0) {
        const hasMatchingSkill = filters.skills.some(skill => 
          candidate.text.toLowerCase().includes(skill.toLowerCase()) ||
          candidate.analysis?.strengths.some(strength => strength.toLowerCase().includes(skill.toLowerCase())) ||
          candidate.analysis?.risks.some(risk => risk.toLowerCase().includes(skill.toLowerCase()))
        );
        if (!hasMatchingSkill) return false;
      }

      // Date range filter
      if (filters.dateRange) {
        if (filters.dateRange.start && candidate.timestamp < filters.dateRange.start) return false;
        if (filters.dateRange.end && candidate.timestamp > filters.dateRange.end) return false;
      }

      // Location filter
      if (filters.location) {
        const locationLower = filters.location.toLowerCase();
        if (!candidate.location?.toLowerCase().includes(locationLower)) return false;
      }

      // Tags filter
      if (filters.tags && filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag =>
          candidate.tags?.some(candidateTag => 
            candidateTag.toLowerCase().includes(tag.toLowerCase())
          )
        );
        if (!hasMatchingTag) return false;
      }

      return true;
    });
  }

  static getFilterCount(filters: FilterOptions): number {
    let count = 0;
    
    if (filters.status?.length) count++;
    if (filters.minScore !== undefined || filters.maxScore !== undefined) count++;
    if (filters.persona?.length) count++;
    if (filters.skills?.length) count++;
    if (filters.dateRange) count++;
    if (filters.location) count++;
    if (filters.tags?.length) count++;
    
    return count;
  }

  static getFilterSummary(filters: FilterOptions): string[] {
    const summary: string[] = [];
    
    if (filters.status?.length) {
      summary.push(`${filters.status.length} status${filters.status.length > 1 ? 'es' : ''}`);
    }
    
    if (filters.minScore !== undefined || filters.maxScore !== undefined) {
      const min = filters.minScore || 0;
      const max = filters.maxScore || 100;
      summary.push(`Score: ${min}-${max}`);
    }
    
    if (filters.persona?.length) {
      summary.push(`${filters.persona.length} persona${filters.persona.length > 1 ? 's' : ''}`);
    }
    
    if (filters.skills?.length) {
      summary.push(`${filters.skills.length} skill${filters.skills.length > 1 ? 's' : ''}`);
    }
    
    if (filters.dateRange) {
      summary.push('Date range');
    }
    
    if (filters.location) {
      summary.push(`Location: ${filters.location}`);
    }
    
    if (filters.tags?.length) {
      summary.push(`${filters.tags.length} tag${filters.tags.length > 1 ? 's' : ''}`);
    }
    
    return summary;
  }
}
