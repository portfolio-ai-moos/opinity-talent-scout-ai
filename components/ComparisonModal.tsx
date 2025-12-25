import React from 'react';
import { X, Users, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { CandidateProfile } from '../types';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidates: CandidateProfile[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({
  isOpen,
  onClose,
  candidates,
  selectedIds,
  onSelectionChange
}) => {
  const selectedCandidates = candidates.filter(c => selectedIds.includes(c.id));

  // Prepare radar chart data
  const radarData = [
    {
      subject: 'Technical',
      ...selectedCandidates.reduce((acc, c, idx) => ({
        ...acc,
        [c.name]: c.analysis?.trinityScores.technical || 0
      }), {})
    },
    {
      subject: 'DevOps Mindset',
      ...selectedCandidates.reduce((acc, c, idx) => ({
        ...acc,
        [c.name]: c.analysis?.trinityScores.devOpsMindset || 0
      }), {})
    },
    {
      subject: 'Growth Mindset',
      ...selectedCandidates.reduce((acc, c, idx) => ({
        ...acc,
        [c.name]: c.analysis?.trinityScores.growthMindset || 0
      }), {})
    }
  ];

  // Prepare bar chart data
  const barData = selectedCandidates.map(c => ({
    name: c.name,
    matchScore: c.analysis?.matchScore || 0,
    technical: c.analysis?.trinityScores.technical || 0,
    devOps: c.analysis?.trinityScores.devOpsMindset || 0,
    growth: c.analysis?.trinityScores.growthMindset || 0
  }));

  const toggleCandidate = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter(i => i !== id));
    } else if (selectedIds.length < 3) {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const colors = ['#3b82f6', '#10b981', '#f59e0b'];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Compare Candidates
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">
          {/* Candidate Selection */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Select up to 3 candidates to compare ({selectedIds.length}/3)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {candidates.filter(c => c.status === 'complete' && c.analysis).map(candidate => (
                <label
                  key={candidate.id}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedIds.includes(candidate.id)
                      ? 'border-opinity-blue bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(candidate.id)}
                    onChange={() => toggleCandidate(candidate.id)}
                    className="mr-3"
                    disabled={!selectedIds.includes(candidate.id) && selectedIds.length >= 3}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{candidate.name}</div>
                    <div className="text-sm text-gray-500">
                      Score: {candidate.analysis?.matchScore || 0}/100
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Comparison Charts */}
          {selectedCandidates.length > 0 && (
            <div className="space-y-6">
              {/* Radar Chart */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Trinity Scores Comparison</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    {selectedCandidates.map((candidate, idx) => (
                      <Radar
                        key={candidate.id}
                        name={candidate.name}
                        dataKey={candidate.name}
                        stroke={colors[idx]}
                        fill={colors[idx]}
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                    ))}
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Bar Chart */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Overall Scores</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="matchScore" fill="#8b5cf6" name="Match Score" />
                    <Bar dataKey="technical" fill="#3b82f6" name="Technical" />
                    <Bar dataKey="devOps" fill="#10b981" name="DevOps" />
                    <Bar dataKey="growth" fill="#f59e0b" name="Growth" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Detailed Comparison Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Aspect
                      </th>
                      {selectedCandidates.map(candidate => (
                        <th key={candidate.id} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {candidate.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Match Score</td>
                      {selectedCandidates.map(candidate => (
                        <td key={candidate.id} className="px-4 py-3 text-sm text-gray-500">
                          {candidate.analysis?.matchScore || 0}/100
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Strengths</td>
                      {selectedCandidates.map(candidate => (
                        <td key={candidate.id} className="px-4 py-3 text-sm text-gray-500">
                          <ul className="space-y-1">
                            {candidate.analysis?.strengths.slice(0, 2).map((strength, idx) => (
                              <li key={idx} className="flex items-start gap-1">
                                <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Risks</td>
                      {selectedCandidates.map(candidate => (
                        <td key={candidate.id} className="px-4 py-3 text-sm text-gray-500">
                          <ul className="space-y-1">
                            {candidate.analysis?.risks.slice(0, 2).map((risk, idx) => (
                              <li key={idx} className="flex items-start gap-1">
                                <AlertCircle className="w-3 h-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                                <span>{risk}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Summary</td>
                      {selectedCandidates.map(candidate => (
                        <td key={candidate.id} className="px-4 py-3 text-sm text-gray-500">
                          <p className="line-clamp-3">{candidate.analysis?.summary || 'No summary available'}</p>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;
