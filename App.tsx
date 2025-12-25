import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import CandidateTable from './components/CandidateTable';
import AnalysisView from './components/AnalysisView';
import ExportImportModal from './components/ExportImportModal';
import ComparisonModal from './components/ComparisonModal';
import FilterPanel from './components/FilterPanel';
import BatchOperationsModal from './components/BatchOperationsModal';
import { CandidateInput, CandidateProfile, FilterOptions } from './types';
import { analyzeCandidateWithGemini } from './services/geminiService';
import { FilterService } from './services/filterService';
import { Box, UserCheck, Users, Filter, Search, Zap } from 'lucide-react';
import './styles/modern.css';

const App: React.FC = () => {
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [showExportImport, setShowExportImport] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [showBatchOps, setShowBatchOps] = useState(false);
  const [batchSelectedIds, setBatchSelectedIds] = useState<string[]>([]);

  // Check for API key on mount/render
  React.useEffect(() => {
    if (!process.env.API_KEY) {
        setApiKeyMissing(true);
    }
  }, []);

  const handleAnalyze = async (data: { persona: string; skills: string[]; candidates: CandidateInput[] }) => {
    if (apiKeyMissing) {
        alert("Missing API KEY. Please check your environment configuration.");
        return;
    }

    setIsAnalyzing(true);
    
    // Create initial profiles for new candidates
    const newProfiles: CandidateProfile[] = data.candidates.map(c => ({
      ...c,
      status: 'pending',
      personaApplied: data.persona,
      timestamp: Date.now()
    }));

    // Add to state immediately so UI updates
    setCandidates(prev => [...newProfiles, ...prev]);

    // Process sequentially (or parallel if prefered, strictly Opinity requested "fast" but sequentially is safer for rate limits)
    // We'll map them to promises
    const analyzePromises = newProfiles.map(async (profile) => {
        // Update status to analyzing
        setCandidates(current => 
            current.map(c => c.id === profile.id ? { ...c, status: 'analyzing' } : c)
        );

        try {
            const analysis = await analyzeCandidateWithGemini(profile, data.persona, data.skills);
            
            setCandidates(current => 
                current.map(c => c.id === profile.id ? { ...c, status: 'complete', analysis } : c)
            );
        } catch (error) {
             setCandidates(current => 
                current.map(c => c.id === profile.id ? { ...c, status: 'error' } : c)
            );
        }
    });

    await Promise.all(analyzePromises);
    setIsAnalyzing(false);
  };

  const handleImport = (importedData: any[]) => {
    // Convert imported data to CandidateProfile format
    const newCandidates: CandidateProfile[] = importedData.map((item, index) => ({
      id: item.id || `imported-${Date.now()}-${index}`,
      name: item.name || 'Unknown',
      text: item.text || item.resume || '',
      status: 'complete' as const,
      personaApplied: item.persona || 'Software Engineer',
      timestamp: item.timestamp || Date.now(),
      location: item.location,
      source: item.source,
      tags: item.tags ? item.tags.split(',').map((t: string) => t.trim()) : [],
      analysis: item.analysis ? {
        matchScore: item.analysis.matchScore || 0,
        summary: item.analysis.summary || '',
        strengths: item.analysis.strengths || [],
        risks: item.analysis.risks || [],
        hiringSignals: item.analysis.hiringSignals || [],
        outreachDraft: item.analysis.outreachDraft || '',
        trinityScores: item.analysis.trinityScores || {
          technical: 0,
          devOpsMindset: 0,
          growthMindset: 0
        }
      } : undefined
    }));

    setCandidates(prev => [...newCandidates, ...prev]);
  };

  const handleUpdateCandidate = (id: string, updates: Partial<CandidateProfile>) => {
    setCandidates(prev => 
      prev.map(c => c.id === id ? { ...c, ...updates } : c)
    );
  };

  const toggleComparison = (id: string) => {
    if (selectedForComparison.includes(id)) {
      setSelectedForComparison(selectedForComparison.filter(i => i !== id));
    } else if (selectedForComparison.length < 3) {
      setSelectedForComparison([...selectedForComparison, id]);
    }
  };

  // Filter candidates based on filters and search
  const filteredCandidates = useMemo(() => {
    return FilterService.filterCandidates(candidates, filters, searchTerm);
  }, [candidates, filters, searchTerm]);

  const filterCount = FilterService.getFilterCount(filters);
  const hasActiveFilters = filterCount > 0 || searchTerm.length > 0;

  const handleBatchStatusUpdate = (ids: string[], status: string) => {
    setCandidates(prev => 
      prev.map(c => ids.includes(c.id) ? { ...c, interviewStage: status as any } : c)
    );
  };

  const handleBatchOutreach = (ids: string[], message: string) => {
    // Add communication history for each candidate
    setCandidates(prev => 
      prev.map(c => {
        if (ids.includes(c.id)) {
          const personalizedMessage = message.replace('[Name]', c.name);
          const newComm = {
            id: `comm-${Date.now()}-${c.id}`,
            type: 'email' as const,
            direction: 'outbound' as const,
            subject: 'Opinity Talent Scout',
            content: personalizedMessage,
            timestamp: Date.now(),
            author: 'System'
          };
          return {
            ...c,
            communicationHistory: [...(c.communicationHistory || []), newComm]
          };
        }
        return c;
      })
    );
  };

  const handleBatchAnalyze = async (ids: string[]) => {
    const candidatesToAnalyze = candidates.filter(c => ids.includes(c.id) && c.status === 'pending');
    
    if (candidatesToAnalyze.length === 0) {
      alert('No candidates to analyze');
      return;
    }

    setIsAnalyzing(true);
    
    // Update status to analyzing
    setCandidates(prev => 
      prev.map(c => ids.includes(c.id) ? { ...c, status: 'analyzing' } : c)
    );

    // Process each candidate
    for (const candidate of candidatesToAnalyze) {
      try {
        // Use default persona and skills for batch analysis
        const analysis = await analyzeCandidateWithGemini(candidate, 'Software Engineer', ['JavaScript', 'React', 'Node.js']);
        
        setCandidates(prev => 
          prev.map(c => c.id === candidate.id ? { ...c, status: 'complete', analysis } : c)
        );
      } catch (error) {
        setCandidates(prev => 
          prev.map(c => c.id === candidate.id ? { ...c, status: 'error' } : c)
        );
      }
    }

    setIsAnalyzing(false);
  };

  const selectedCandidate = candidates.find(c => c.id === selectedCandidateId);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 font-sans text-white animated-bg">
      
      {/* Sidebar Navigation */}
      <Sidebar onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />

      {/* Main Content Area */}
      <main className="flex-1 ml-80 p-8 md:p-12 overflow-y-auto">
        
        {/* Top Header */}
        <header className="mb-10 flex justify-between items-end border-b border-white/10 pb-6">
          <div className="scale-in">
            <h1 className="text-4xl font-black tracking-tight text-white flex items-center">
              <span className="w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-3 glow-primary"></span>
              Opinity Talent Scout AI
            </h1>
            <p className="text-gray-300 mt-2 text-lg font-light">AI-powered recruitment intelligence for elite engineers</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search candidates..."
                className="input pl-10 pr-4 py-2 text-sm w-64"
              />
            </div>
            <button
              onClick={() => setShowFilters(true)}
              className={`btn btn-secondary relative ${hasActiveFilters ? 'glow-primary' : ''}`}
            >
              <Filter className="w-4 h-4" />
              Filters
              {filterCount > 0 && (
                <span className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-xs font-bold text-white">
                  {filterCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setShowExportImport(true)}
              className="btn btn-secondary"
            >
              <Box className="w-4 h-4" />
              Export/Import
            </button>
            <button
              onClick={() => setShowComparison(true)}
              className="btn btn-secondary"
              disabled={selectedForComparison.length === 0}
            >
              <Users className="w-4 h-4" />
              Compare
              {selectedForComparison.length > 0 && (
                <span className="ml-1 text-xs bg-white/20 px-2 py-1 rounded-full">
                  {selectedForComparison.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setComparisonMode(!comparisonMode)}
              className={`btn ${comparisonMode ? 'btn-primary' : 'btn-secondary'}`}
            >
              <UserCheck className="w-4 h-4" />
              {comparisonMode ? 'Exit Compare' : 'Select'}
            </button>
            <button
              onClick={() => setShowBatchOps(true)}
              className="btn btn-secondary"
              disabled={batchSelectedIds.length === 0}
            >
              <Zap className="w-4 h-4" />
              Batch Actions
              {batchSelectedIds.length > 0 && (
                <span className="ml-1 text-xs bg-white/20 px-2 py-1 rounded-full">
                  {batchSelectedIds.length}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        {selectedCandidate ? (
          <AnalysisView 
            candidate={selectedCandidate} 
            onBack={() => setSelectedCandidateId(null)}
            onUpdateCandidate={(updates) => handleUpdateCandidate(selectedCandidate.id, updates)}
          />
        ) : (
          <div className="space-y-6">
            
            {/* Empty State */}
            {candidates.length === 0 && (
              <div className="flex flex-col items-center justify-center h-96 bg-white rounded-xl border-2 border-dashed border-gray-200 text-center p-8">
                <div className="bg-gray-50 p-4 rounded-full mb-4">
                    <UserCheck className="w-10 h-10 text-opinity-blue" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Scout</h3>
                <p className="text-gray-500 max-w-md">
                  Select a persona and paste candidate details on the left to generate deep-dive engineering analysis.
                </p>
              </div>
            )}

            {/* Results Table */}
            {filteredCandidates.length > 0 && (
                <>
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-lg font-bold text-gray-800">
                            Analysis Queue
                            {hasActiveFilters && (
                                <span className="ml-2 text-sm font-normal text-gray-500">
                                    ({filteredCandidates.length} of {candidates.length} candidates)
                                </span>
                            )}
                        </h2>
                        <div className="flex items-center gap-2">
                            {hasActiveFilters && (
                                <button
                                    onClick={() => {
                                        setFilters({});
                                        setSearchTerm('');
                                    }}
                                    className="text-xs text-gray-500 hover:text-gray-700 underline"
                                >
                                    Clear filters
                                </button>
                            )}
                            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                {filteredCandidates.length} Candidates
                            </span>
                        </div>
                    </div>
                    <CandidateTable 
                        candidates={filteredCandidates} 
                        onSelect={(c) => setSelectedCandidateId(c.id)}
                        comparisonMode={comparisonMode}
                        selectedForComparison={selectedForComparison}
                        onToggleComparison={toggleComparison}
                    />
                </>
            )}
            
            {/* No results */}
            {filteredCandidates.length === 0 && candidates.length > 0 && (
                <div className="flex flex-col items-center justify-center h-64 bg-white rounded-xl border border-gray-200 text-center p-8">
                    <Filter className="w-12 h-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No candidates found</h3>
                    <p className="text-gray-500 mb-4">
                        {hasActiveFilters ? 'Try adjusting your filters or search terms' : 'No candidates match your criteria'}
                    </p>
                    {hasActiveFilters && (
                        <button
                            onClick={() => {
                                setFilters({});
                                setSearchTerm('');
                            }}
                            className="px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                            Clear all filters
                        </button>
                    )}
                </div>
            )}
          </div>
        )}
      </main>
      
      {/* Export/Import Modal */}
      <ExportImportModal
        isOpen={showExportImport}
        onClose={() => setShowExportImport(false)}
        candidates={candidates}
        onImport={handleImport}
      />
      
      {/* Comparison Modal */}
      <ComparisonModal
        isOpen={showComparison}
        onClose={() => setShowComparison(false)}
        candidates={candidates}
        selectedIds={selectedForComparison}
        onSelectionChange={setSelectedForComparison}
      />
      
      {/* Filter Panel */}
      <FilterPanel
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onFiltersChange={setFilters}
        candidatesCount={candidates.length}
      />
      
      {/* Batch Operations Modal */}
      <BatchOperationsModal
        isOpen={showBatchOps}
        onClose={() => setShowBatchOps(false)}
        candidates={candidates}
        selectedIds={batchSelectedIds}
        onSelectionChange={setBatchSelectedIds}
        onBatchStatusUpdate={handleBatchStatusUpdate}
        onBatchOutreach={handleBatchOutreach}
        onBatchAnalyze={handleBatchAnalyze}
      />
    </div>
  );
};

export default App;
