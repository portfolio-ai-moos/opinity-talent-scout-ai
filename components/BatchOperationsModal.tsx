import React, { useState } from 'react';
import { X, Mail, UserCheck, AlertCircle, CheckSquare, Square, Send } from 'lucide-react';
import { CandidateProfile, InterviewStage } from '../types';

interface BatchOperationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidates: CandidateProfile[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onBatchStatusUpdate: (ids: string[], status: string) => void;
  onBatchOutreach: (ids: string[], message: string) => void;
  onBatchAnalyze: (ids: string[]) => void;
}

const BatchOperationsModal: React.FC<BatchOperationsModalProps> = ({
  isOpen,
  onClose,
  candidates,
  selectedIds,
  onSelectionChange,
  onBatchStatusUpdate,
  onBatchOutreach,
  onBatchAnalyze
}) => {
  const [activeTab, setActiveTab] = useState<'select' | 'actions'>('select');
  const [outreachMessage, setOutreachMessage] = useState('');
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [actionTarget, setActionTarget] = useState<'selected' | 'all'>('selected');

  const actionableCandidates = candidates.filter(c => c.status === 'complete');
  const selectedCandidates = actionableCandidates.filter(c => selectedIds.includes(c.id));

  const toggleCandidate = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter(i => i !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const toggleAll = () => {
    if (selectedIds.length === actionableCandidates.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(actionableCandidates.map(c => c.id));
    }
  };

  const handleStatusUpdate = () => {
    if (!selectedAction) return;
    const targetIds = actionTarget === 'selected' ? selectedIds : actionableCandidates.map(c => c.id);
    onBatchStatusUpdate(targetIds, selectedAction);
    onClose();
  };

  const handleOutreach = () => {
    if (!outreachMessage.trim()) return;
    const targetIds = actionTarget === 'selected' ? selectedIds : actionableCandidates.map(c => c.id);
    onBatchOutreach(targetIds, outreachMessage);
    onClose();
  };

  const handleAnalyze = () => {
    const pendingCandidates = candidates.filter(c => c.status === 'pending');
    const targetIds = actionTarget === 'selected' 
      ? selectedIds.filter(id => candidates.find(c => c.id === id)?.status === 'pending')
      : pendingCandidates.map(c => c.id);
    
    if (targetIds.length === 0) {
      alert('No candidates to analyze');
      return;
    }
    
    onBatchAnalyze(targetIds);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Batch Operations</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('select')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'select'
                  ? 'border-opinity-blue text-opinity-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Select Candidates ({selectedIds.length})
            </button>
            <button
              onClick={() => setActiveTab('actions')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'actions'
                  ? 'border-opinity-blue text-opinity-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Actions
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-10rem)]">
          {activeTab === 'select' && (
            <div className="space-y-4">
              {/* Selection Controls */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleAll}
                    className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900"
                  >
                    {selectedIds.length === actionableCandidates.length ? (
                      <CheckSquare className="w-5 h-5 text-opinity-blue" />
                    ) : (
                      <Square className="w-5 h-5 text-gray-400" />
                    )}
                    {selectedIds.length === actionableCandidates.length ? 'Deselect All' : 'Select All'}
                  </button>
                  <span className="text-sm text-gray-500">
                    {selectedIds.length} of {actionableCandidates.length} selected
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('actions')}
                  disabled={selectedIds.length === 0}
                  className="px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue to Actions
                </button>
              </div>

              {/* Candidate List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {actionableCandidates.map(candidate => (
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
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{candidate.name}</div>
                      <div className="text-sm text-gray-500">
                        Score: {candidate.analysis?.matchScore || 0}/100 • {candidate.personaApplied}
                      </div>
                    </div>
                    {candidate.analysis?.matchScore && (
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        candidate.analysis.matchScore >= 80 ? 'bg-green-100 text-green-800' :
                        candidate.analysis.matchScore >= 60 ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {candidate.analysis.matchScore}%
                      </div>
                    )}
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'actions' && (
            <div className="space-y-6">
              {/* Target Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Apply to
                </label>
                <div className="flex gap-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="selected"
                      checked={actionTarget === 'selected'}
                      onChange={(e) => setActionTarget(e.target.value as 'selected' | 'all')}
                      className="mr-2"
                    />
                    <span className="text-sm">Selected candidates ({selectedIds.length})</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="all"
                      checked={actionTarget === 'all'}
                      onChange={(e) => setActionTarget(e.target.value as 'selected' | 'all')}
                      className="mr-2"
                    />
                    <span className="text-sm">All actionable candidates ({actionableCandidates.length})</span>
                  </label>
                </div>
              </div>

              {/* Status Update */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <UserCheck className="w-4 h-4 mr-2" />
                  Update Status
                </h3>
                <div className="space-y-3">
                  <select
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                  >
                    <option value="">Select new status...</option>
                    {Object.values(InterviewStage).map(stage => (
                      <option key={stage} value={stage}>{stage}</option>
                    ))}
                    <option value="rejected">Rejected</option>
                  </select>
                  <button
                    onClick={handleStatusUpdate}
                    disabled={!selectedAction}
                    className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Update Status
                  </button>
                </div>
              </div>

              {/* Bulk Analyze */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Bulk Analyze
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  Analyze all pending candidates in the selected group.
                </p>
                <button
                  onClick={handleAnalyze}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Start Analysis
                </button>
              </div>

              {/* Mass Outreach */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <Mail className="w-4 h-4 mr-2" />
                  Mass Outreach
                </h3>
                <div className="space-y-3">
                  <textarea
                    value={outreachMessage}
                    onChange={(e) => setOutreachMessage(e.target.value)}
                    rows={4}
                    placeholder="Enter your outreach message... Use [Name] as a placeholder for the candidate's name."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                  />
                  <button
                    onClick={handleOutreach}
                    disabled={!outreachMessage.trim()}
                    className="w-full px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Send Outreach
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchOperationsModal;
