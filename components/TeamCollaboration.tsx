import React, { useState, useEffect } from 'react';
import { Users, Plus, Share2, MessageSquare, Clock, Eye, EyeOff, Search } from 'lucide-react';
import { SharedPool, CollaborationService } from '../services/collaborationService';
import { CandidateProfile, TeamMember } from '../types';

interface TeamCollaborationProps {
  candidates: CandidateProfile[];
  currentUser: TeamMember;
  onCandidateSelect: (candidate: CandidateProfile) => void;
}

const TeamCollaboration: React.FC<TeamCollaborationProps> = ({
  candidates,
  currentUser,
  onCandidateSelect
}) => {
  const [pools, setPools] = useState<SharedPool[]>([]);
  const [selectedPool, setSelectedPool] = useState<SharedPool | null>(null);
  const [showCreatePool, setShowCreatePool] = useState(false);
  const [poolName, setPoolName] = useState('');
  const [poolDescription, setPoolDescription] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [recentEvents, setRecentEvents] = useState<any[]>([]);

  const collaborationService = CollaborationService.getInstance();

  useEffect(() => {
    collaborationService.setCurrentUser(currentUser);
    loadPools();
    loadRecentEvents();
  }, [currentUser]);

  const loadPools = () => {
    const userPools = collaborationService.getPools();
    setPools(userPools);
  };

  const loadRecentEvents = () => {
    const events = collaborationService.getRecentEvents(10);
    setRecentEvents(events);
  };

  const handleCreatePool = async () => {
    if (!poolName.trim()) return;

    try {
      const newPool = await collaborationService.createPool(poolName, poolDescription);
      setPoolName('');
      setPoolDescription('');
      setShowCreatePool(false);
      loadPools();
      setSelectedPool(newPool);
    } catch (error) {
      console.error('Failed to create pool:', error);
    }
  };

  const handleSharePool = async (poolId: string) => {
    // In a real implementation, this would show a user selection modal
    // For now, we'll just make it public
    const pool = pools.find(p => p.id === poolId);
    if (pool) {
      pool.isPublic = !pool.isPublic;
      setPools([...pools]);
    }
  };

  const getPoolCandidates = (pool: SharedPool) => {
    return collaborationService.getPoolCandidates(pool.id, candidates);
  };

  const filteredPools = pools.filter(pool =>
    pool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pool.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Team Collaboration
        </h2>
        <button
          onClick={() => setShowCreatePool(true)}
          className="flex items-center gap-2 px-3 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          New Pool
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search pools..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pools List */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Shared Pools</h3>
          {filteredPools.map(pool => (
            <div
              key={pool.id}
              onClick={() => setSelectedPool(pool)}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedPool?.id === pool.id
                  ? 'border-opinity-blue bg-blue-50'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 text-sm">{pool.name}</h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{pool.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Users className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-500">{pool.members.length} members</span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500">{pool.candidates.length} candidates</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {pool.isPublic ? (
                    <Eye className="w-4 h-4 text-green-500" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSharePool(pool.id);
                    }}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <Share2 className="w-3 h-3 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pool Details */}
        <div className="lg:col-span-2">
          {selectedPool ? (
            <div className="space-y-4">
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-lg font-medium text-gray-900">{selectedPool.name}</h3>
                <p className="text-gray-600 text-sm mt-1">{selectedPool.description}</p>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {selectedPool.members.length} members
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    {selectedPool.candidates.length} candidates
                  </div>
                  {selectedPool.isPublic && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                      Public
                    </span>
                  )}
                </div>
              </div>

              {/* Pool Candidates */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">Candidates in Pool</h4>
                <div className="space-y-2">
                  {getPoolCandidates(selectedPool).map(candidate => (
                    <div
                      key={candidate.id}
                      onClick={() => onCandidateSelect(candidate)}
                      className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium text-gray-900">{candidate.name}</h5>
                          <p className="text-sm text-gray-500">
                            {candidate.personaApplied} • Score: {candidate.analysis?.matchScore || 0}/100
                          </p>
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(candidate.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                  {getPoolCandidates(selectedPool).length === 0 && (
                    <p className="text-gray-500 text-center py-8">No candidates in this pool yet</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Pool</h3>
              <p className="text-gray-500">Choose a shared pool to view its candidates and collaborate with your team.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8 border-t border-gray-200 pt-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Recent Activity
        </h3>
        <div className="space-y-2">
          {recentEvents.map(event => (
            <div key={event.id} className="flex items-center gap-3 text-sm text-gray-600">
              <div className="w-2 h-2 bg-opinity-blue rounded-full"></div>
              <span>{event.type.replace('_', ' ')}</span>
              <span className="text-gray-400">•</span>
              <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
            </div>
          ))}
          {recentEvents.length === 0 && (
            <p className="text-gray-500 text-center py-4">No recent activity</p>
          )}
        </div>
      </div>

      {/* Create Pool Modal */}
      {showCreatePool && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Pool</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pool Name</label>
                <input
                  type="text"
                  value={poolName}
                  onChange={(e) => setPoolName(e.target.value)}
                  placeholder="Enter pool name..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={poolDescription}
                  onChange={(e) => setPoolDescription(e.target.value)}
                  placeholder="Describe the purpose of this pool..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreatePool(false);
                  setPoolName('');
                  setPoolDescription('');
                }}
                className="flex-1 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePool}
                disabled={!poolName.trim()}
                className="flex-1 px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Pool
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamCollaboration;
