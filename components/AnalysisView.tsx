import React, { useState } from 'react';
import { CandidateProfile, CandidateNote, CommunicationEntry, InterviewStage } from '../types';
import { AlertTriangle, CheckCircle, Mail, Download, ArrowLeft, Target, Cpu, TrendingUp, Clock, MessageSquare } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import NotesTimeline from './NotesTimeline';

interface AnalysisViewProps {
  candidate: CandidateProfile;
  onBack: () => void;
  onUpdateCandidate?: (updates: Partial<CandidateProfile>) => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ candidate, onBack, onUpdateCandidate }) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'timeline'>('analysis');
  
  if (!candidate.analysis) return null;

  const { analysis } = candidate;

  // Data for the Trinity Score Chart
  const chartData = [
    { name: 'Technical', score: analysis.trinityScores.technical, color: '#00a4e8' },
    { name: 'DevOps', score: analysis.trinityScores.devOpsMindset, color: '#599229' },
    { name: 'Growth', score: analysis.trinityScores.growthMindset, color: '#9b51e0' },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleAddNote = (note: Omit<CandidateNote, 'id' | 'timestamp'>) => {
    const newNote: CandidateNote = {
      ...note,
      id: `note-${Date.now()}`,
      timestamp: Date.now()
    };
    onUpdateCandidate?.({
      notes: [...(candidate.notes || []), newNote]
    });
  };

  const handleAddCommunication = (comm: Omit<CommunicationEntry, 'id' | 'timestamp'>) => {
    const newComm: CommunicationEntry = {
      ...comm,
      id: `comm-${Date.now()}`,
      timestamp: Date.now()
    };
    onUpdateCandidate?.({
      communicationHistory: [...(candidate.communicationHistory || []), newComm]
    });
  };

  const handleUpdateStage = (stage: InterviewStage) => {
    onUpdateCandidate?.({ interviewStage: stage });
  };

  const handleDeleteNote = (noteId: string) => {
    onUpdateCandidate?.({
      notes: candidate.notes?.filter(n => n.id !== noteId) || []
    });
  };

  const handleDeleteCommunication = (commId: string) => {
    onUpdateCandidate?.({
      communicationHistory: candidate.communicationHistory?.filter(c => c.id !== commId) || []
    });
  };

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-fade-in">
      {/* Header Actions */}
      <div className="flex items-center justify-between mb-8 print:hidden">
        <button 
          onClick={onBack}
          className="flex items-center text-gray-500 hover:text-opinity-black transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to List
        </button>
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrint}
            className="flex items-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 print:hidden">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('analysis')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'analysis'
                  ? 'border-opinity-blue text-opinity-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                Analysis
              </div>
            </button>
            <button
              onClick={() => setActiveTab('timeline')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'timeline'
                  ? 'border-opinity-blue text-opinity-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Timeline & Notes
                {candidate.notes && candidate.notes.length > 0 && (
                  <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                    {candidate.notes.length + (candidate.communicationHistory?.length || 0)}
                  </span>
                )}
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Analysis Card */}
      {activeTab === 'analysis' ? (
      <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden print:border-none print:shadow-none">
        
        {/* Header Banner */}
        <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-gradient-to-r from-gray-50 to-white">
          <div>
            <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{candidate.name}</h1>
                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium border border-gray-200">
                    {candidate.personaApplied}
                </span>
            </div>
            <p className="text-gray-500 max-w-2xl">{analysis.summary}</p>
          </div>
          
          <div className="flex flex-col items-center flex-shrink-0 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Match Score</span>
            <div className={`text-4xl font-black ${
                analysis.matchScore >= 80 ? 'text-opinity-green' : 
                analysis.matchScore >= 60 ? 'text-opinity-blue' : 'text-orange-500'
            }`}>
              {analysis.matchScore}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
            
            {/* Left Column: Scores & Signals */}
            <div className="p-8 space-y-8 lg:col-span-1 bg-gray-50/30">
                
                {/* Opinity Trinity Chart */}
                <section>
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-6 flex items-center">
                        <Target className="w-4 h-4 mr-2" /> Opinity Trinity
                    </h3>
                    <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                                <XAxis type="number" domain={[0, 100]} hide />
                                <YAxis dataKey="name" type="category" width={70} tick={{fontSize: 12}} />
                                <Tooltip cursor={{fill: 'transparent'}} />
                                <Bar dataKey="score" barSize={20} radius={[0, 4, 4, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                {/* Hiring Signals */}
                <section>
                     <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4 flex items-center">
                        <TrendingUp className="w-4 h-4 mr-2" /> Signals Detected
                    </h3>
                    <ul className="space-y-2">
                        {analysis.hiringSignals.length > 0 ? (
                            analysis.hiringSignals.map((signal, i) => (
                                <li key={i} className="flex items-start text-sm text-gray-600 bg-white p-2 rounded border border-gray-100">
                                    <span className="w-1.5 h-1.5 rounded-full bg-opinity-purple mt-1.5 mr-2 flex-shrink-0"></span>
                                    {signal}
                                </li>
                            ))
                        ) : (
                            <li className="text-sm text-gray-400 italic">No specific signals detected.</li>
                        )}
                    </ul>
                </section>
            </div>

            {/* Middle Column: Strengths & Risks */}
            <div className="p-8 space-y-8 lg:col-span-1">
                 <section>
                    <h3 className="text-sm font-bold text-opinity-green uppercase tracking-wide mb-4 flex items-center">
                        <CheckCircle className="w-4 h-4 mr-2" /> Key Strengths
                    </h3>
                    <ul className="space-y-3">
                        {analysis.strengths.map((str, i) => (
                            <li key={i} className="flex items-start text-sm text-gray-700">
                                <span className="mr-3 text-opinity-green font-bold">•</span>
                                {str}
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h3 className="text-sm font-bold text-orange-500 uppercase tracking-wide mb-4 flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-2" /> Risks & Unknowns
                    </h3>
                    <ul className="space-y-3">
                         {analysis.risks.length > 0 ? (
                            analysis.risks.map((risk, i) => (
                                <li key={i} className="flex items-start text-sm text-gray-700">
                                    <span className="mr-3 text-orange-500 font-bold">•</span>
                                    {risk}
                                </li>
                            ))
                         ) : (
                            <li className="text-sm text-gray-500">None identified.</li>
                         )}
                    </ul>
                </section>
            </div>

            {/* Right Column: Outreach Draft */}
            <div className="p-8 lg:col-span-1 bg-gray-50">
                <h3 className="text-sm font-bold text-opinity-blue uppercase tracking-wide mb-4 flex items-center">
                    <Mail className="w-4 h-4 mr-2" /> Outreach Draft
                </h3>
                
                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm relative">
                    <div className="absolute top-0 right-0 bg-yellow-100 text-yellow-800 text-[10px] font-bold px-2 py-1 rounded-bl-lg rounded-tr-lg border-b border-l border-yellow-200">
                        HUMAN REVIEW REQ
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
                        {analysis.outreachDraft}
                    </pre>
                </div>
                
                <div className="mt-4 flex gap-2">
                     <button 
                        onClick={() => {navigator.clipboard.writeText(analysis.outreachDraft)}}
                        className="text-xs text-opinity-blue hover:underline font-medium"
                     >
                         Copy to clipboard
                     </button>
                </div>
            </div>

        </div>
      </div>
      <div className="mt-8 text-center text-xs text-gray-400 print:hidden">
        AI-generated analysis based on provided text. Verify all claims before outreach.
      </div>
      </>
      ) : (
        <NotesTimeline
          candidateId={candidate.id}
          notes={candidate.notes || []}
          communications={candidate.communicationHistory || []}
          interviewStage={candidate.interviewStage}
          onAddNote={handleAddNote}
          onAddCommunication={handleAddCommunication}
          onUpdateStage={handleUpdateStage}
          onDeleteNote={handleDeleteNote}
          onDeleteCommunication={handleDeleteCommunication}
          currentUser="Current User"
        />
      )}
    </div>
  );
};

export default AnalysisView;
