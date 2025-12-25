import React from 'react';
import { CandidateProfile } from '../types';
import { ArrowRight, Loader2, AlertCircle, CheckSquare, Square } from 'lucide-react';

interface CandidateTableProps {
  candidates: CandidateProfile[];
  onSelect: (candidate: CandidateProfile) => void;
  comparisonMode?: boolean;
  selectedForComparison?: string[];
  onToggleComparison?: (id: string) => void;
}

const CandidateTable: React.FC<CandidateTableProps> = ({ 
  candidates, 
  onSelect, 
  comparisonMode = false,
  selectedForComparison = [],
  onToggleComparison 
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Candidate</th>
              {comparisonMode && (
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Compare
                </th>
              )}
              <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Persona</th>
              <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Match</th>
              <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {candidates.map((candidate) => (
              <tr 
                key={candidate.id} 
                className="hover:bg-gray-50/50 transition-colors cursor-pointer group"
                onClick={() => candidate.status === 'complete' && onSelect(candidate)}
              >
                <td className="py-4 px-6">
                    <div className="font-medium text-gray-900">{candidate.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5 truncate max-w-[150px]">
                        {candidate.text ? candidate.text.substring(0, 30) + '...' : 'File Upload'}
                    </div>
                </td>
                {comparisonMode && (
                    <td className="py-4 px-6">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleComparison?.(candidate.id);
                            }}
                            disabled={candidate.status !== 'complete'}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {selectedForComparison?.includes(candidate.id) ? (
                                <CheckSquare className="w-5 h-5 text-opinity-blue" />
                            ) : (
                                <Square className="w-5 h-5 text-gray-400" />
                            )}
                        </button>
                    </td>
                )}
                <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {candidate.personaApplied}
                    </span>
                </td>
                <td className="py-4 px-6">
                    {candidate.analysis ? (
                        <div className="flex items-center space-x-2">
                             <div className={`text-lg font-bold ${
                                candidate.analysis.matchScore >= 80 ? 'text-opinity-green' : 
                                candidate.analysis.matchScore >= 60 ? 'text-opinity-blue' : 'text-orange-500'
                             }`}>
                                {candidate.analysis.matchScore}%
                             </div>
                             <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                 <div 
                                    className={`h-full rounded-full ${
                                        candidate.analysis.matchScore >= 80 ? 'bg-opinity-green' : 
                                        candidate.analysis.matchScore >= 60 ? 'bg-opinity-blue' : 'bg-orange-500'
                                    }`} 
                                    style={{ width: `${candidate.analysis.matchScore}%` }}
                                 />
                             </div>
                        </div>
                    ) : (
                        <span className="text-gray-300">-</span>
                    )}
                </td>
                <td className="py-4 px-6">
                    {candidate.status === 'analyzing' && (
                        <span className="flex items-center text-xs text-opinity-blue font-medium">
                            <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                            Analyzing...
                        </span>
                    )}
                    {candidate.status === 'complete' && (
                        <span className="flex items-center text-xs text-opinity-green font-medium">
                            Ready
                        </span>
                    )}
                    {candidate.status === 'error' && (
                        <span className="flex items-center text-xs text-red-500 font-medium">
                            <AlertCircle className="w-3 h-3 mr-1.5" />
                            Failed
                        </span>
                    )}
                     {candidate.status === 'pending' && (
                        <span className="text-xs text-gray-400">Waiting...</span>
                    )}
                </td>
                <td className="py-4 px-6 text-right">
                    {candidate.status === 'complete' && (
                        <button className="text-gray-400 hover:text-opinity-blue transition-colors p-1 rounded-full hover:bg-opinity-blue/10">
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CandidateTable;
