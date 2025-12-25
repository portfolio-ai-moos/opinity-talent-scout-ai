import React, { useState } from 'react';
import { format } from 'date-fns';
import { MessageSquare, Phone, Mail, Calendar, User, FileText, Plus, X, Edit, Trash2 } from 'lucide-react';
import { CandidateNote, CommunicationEntry, InterviewStage } from '../types';

interface NotesTimelineProps {
  candidateId: string;
  notes: CandidateNote[];
  communications: CommunicationEntry[];
  interviewStage?: InterviewStage;
  onAddNote: (note: Omit<CandidateNote, 'id' | 'timestamp'>) => void;
  onAddCommunication: (comm: Omit<CommunicationEntry, 'id' | 'timestamp'>) => void;
  onUpdateStage: (stage: InterviewStage) => void;
  onDeleteNote: (noteId: string) => void;
  onDeleteCommunication: (commId: string) => void;
  currentUser: string;
}

const NotesTimeline: React.FC<NotesTimelineProps> = ({
  candidateId,
  notes,
  communications,
  interviewStage,
  onAddNote,
  onAddCommunication,
  onUpdateStage,
  onDeleteNote,
  onDeleteCommunication,
  currentUser
}) => {
  const [showAddNote, setShowAddNote] = useState(false);
  const [showAddComm, setShowAddComm] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [noteType, setNoteType] = useState<CandidateNote['type']>('general');
  const [commData, setCommData] = useState({
    type: 'email' as CommunicationEntry['type'],
    direction: 'outbound' as CommunicationEntry['direction'],
    subject: '',
    content: ''
  });

  // Combine and sort all timeline items
  const timelineItems = [
    ...notes.map(n => ({ ...n, itemType: 'note' as const })),
    ...communications.map(c => ({ ...c, itemType: 'communication' as const }))
  ].sort((a, b) => b.timestamp - a.timestamp);

  const getIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'phone': return <Phone className="w-4 h-4" />;
      case 'meeting': return <Calendar className="w-4 h-4" />;
      case 'interview': return <User className="w-4 h-4" />;
      case 'assessment': return <FileText className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const handleAddNote = () => {
    if (noteContent.trim()) {
      onAddNote({
        content: noteContent,
        author: currentUser,
        type: noteType
      });
      setNoteContent('');
      setShowAddNote(false);
    }
  };

  const handleAddCommunication = () => {
    if (commData.content.trim()) {
      onAddCommunication({
        ...commData,
        author: currentUser
      });
      setCommData({ type: 'email', direction: 'outbound', subject: '', content: '' });
      setShowAddComm(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Interview Stage */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Interview Stage</h3>
        <select
          value={interviewStage || ''}
          onChange={(e) => onUpdateStage(e.target.value as InterviewStage)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
        >
          <option value="">Select Stage</option>
          {Object.values(InterviewStage).map(stage => (
            <option key={stage} value={stage}>{stage}</option>
          ))}
        </select>
      </div>

      {/* Add Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => setShowAddNote(true)}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Note
        </button>
        <button
          onClick={() => setShowAddComm(true)}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Log Communication
        </button>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {timelineItems.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No notes or communications yet</p>
        ) : (
          timelineItems.map((item, idx) => (
            <div key={`${item.itemType}-${item.id}`} className="relative">
              {/* Timeline line */}
              {idx < timelineItems.length - 1 && (
                <div className="absolute left-4 top-8 w-0.5 h-full bg-gray-200" />
              )}
              
              <div className="flex gap-3">
                {/* Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  item.itemType === 'note' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                }`}>
                  {getIcon(item.itemType === 'note' ? item.type : item.type)}
                </div>
                
                {/* Content */}
                <div className="flex-1 bg-white rounded-lg border border-gray-200 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span className="font-medium">
                        {item.itemType === 'note' ? item.author : item.author || 'System'}
                      </span>
                      <span>•</span>
                      <span>{format(new Date(item.timestamp), 'MMM d, yyyy h:mm a')}</span>
                      {item.itemType === 'communication' && (
                        <>
                          <span>•</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            item.direction === 'inbound' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {item.direction}
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => item.itemType === 'note' 
                        ? onDeleteNote(item.id)
                        : onDeleteCommunication(item.id)
                      }
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {item.itemType === 'communication' && item.subject && (
                    <p className="font-medium text-gray-900 mb-2">{item.subject}</p>
                  )}
                  
                  <p className="text-gray-700 whitespace-pre-wrap">{item.content}</p>
                  
                  {item.itemType === 'note' && (
                    <div className="mt-2">
                      <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                        {item.type}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Note Modal */}
      {showAddNote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Add Note</h3>
              <button
                onClick={() => setShowAddNote(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value as CandidateNote['type'])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                >
                  <option value="general">General</option>
                  <option value="interview">Interview</option>
                  <option value="assessment">Assessment</option>
                  <option value="reference">Reference</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Note
                </label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                  placeholder="Enter your note..."
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleAddNote}
                  className="flex-1 px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600"
                >
                  Add Note
                </button>
                <button
                  onClick={() => setShowAddNote(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Communication Modal */}
      {showAddComm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Log Communication</h3>
              <button
                onClick={() => setShowAddComm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    value={commData.type}
                    onChange={(e) => setCommData({ ...commData, type: e.target.value as CommunicationEntry['type'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                  >
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                    <option value="meeting">Meeting</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Direction
                  </label>
                  <select
                    value={commData.direction}
                    onChange={(e) => setCommData({ ...commData, direction: e.target.value as CommunicationEntry['direction'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                  >
                    <option value="inbound">Inbound</option>
                    <option value="outbound">Outbound</option>
                  </select>
                </div>
              </div>
              
              {commData.type === 'email' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={commData.subject}
                    onChange={(e) => setCommData({ ...commData, subject: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                    placeholder="Email subject..."
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content
                </label>
                <textarea
                  value={commData.content}
                  onChange={(e) => setCommData({ ...commData, content: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opinity-blue"
                  placeholder="Communication details..."
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleAddCommunication}
                  className="flex-1 px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600"
                >
                  Log Communication
                </button>
                <button
                  onClick={() => setShowAddComm(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesTimeline;
