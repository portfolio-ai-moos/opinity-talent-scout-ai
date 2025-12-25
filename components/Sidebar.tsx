import React, { useState, ChangeEvent } from 'react';
import { Plus, Upload, X, FileText, Check } from 'lucide-react';
import { PERSONA_OPTIONS } from '../constants';
import { SKILL_OPTIONS, CandidateInput } from '../types';

interface SidebarProps {
  onAnalyze: (data: { persona: string; skills: string[]; candidates: CandidateInput[] }) => void;
  isAnalyzing: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ onAnalyze, isAnalyzing }) => {
  const [selectedPersona, setSelectedPersona] = useState(PERSONA_OPTIONS[0].value);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [textInput, setTextInput] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<CandidateInput[]>([]);

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onload = (event) => {
        const base64String = event.target?.result as string;
        // Extract base64 part only
        const base64Data = base64String.split(',')[1];
        
        const newCandidate: CandidateInput = {
            id: crypto.randomUUID(),
            name: file.name.split('.')[0],
            text: '', // Text might be extracted by AI from the file
            fileData: {
                mimeType: file.type,
                data: base64Data
            }
        };
        setUploadedFiles(prev => [...prev, newCandidate]);
      };

      reader.readAsDataURL(file);
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = () => {
    // Combine text input as a candidate if present
    const candidatesToAnalyze = [...uploadedFiles];
    
    if (textInput.trim()) {
      candidatesToAnalyze.push({
        id: crypto.randomUUID(),
        name: "Manual Entry Candidate",
        text: textInput
      });
    }

    if (candidatesToAnalyze.length === 0) {
      alert("Please provide at least one candidate via text or file.");
      return;
    }

    onAnalyze({
      persona: selectedPersona,
      skills: selectedSkills,
      candidates: candidatesToAnalyze
    });
    
    // Reset inputs slightly for UX, but maybe keep persona/skills
    setTextInput('');
    setUploadedFiles([]);
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 h-screen overflow-y-auto flex flex-col shadow-sm fixed left-0 top-0 z-20">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-opinity-black tracking-tight">Configuration</h2>
        <p className="text-xs text-gray-500 mt-1">Setup your search parameters</p>
      </div>

      <div className="p-6 space-y-8 flex-1">
        {/* 1. Persona */}
        <section>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            1. Target Persona
          </label>
          <div className="relative">
            <select
              value={selectedPersona}
              onChange={(e) => setSelectedPersona(e.target.value)}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-opinity-blue focus:border-opinity-blue outline-none appearance-none cursor-pointer"
            >
              {PERSONA_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="absolute right-3 top-3 pointer-events-none text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </section>

        {/* 2. Skills */}
        <section>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            2. Required Skills
          </label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map(skill => {
              const isSelected = selectedSkills.includes(skill);
              return (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${
                    isSelected
                      ? 'bg-opinity-blue/10 border-opinity-blue text-opinity-blue'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Data Input */}
        <section>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            3. Candidate Data
          </label>
          
          <div className="space-y-4">
            {/* File Upload Area */}
            <div className="relative group">
               <input 
                 type="file" 
                 id="file-upload" 
                 className="hidden" 
                 onChange={handleFileUpload}
                 accept=".pdf,.txt,.docx,.csv"
               />
               <label 
                 htmlFor="file-upload"
                 className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
               >
                 <Upload className="w-5 h-5 text-gray-400 mb-1" />
                 <span className="text-xs text-gray-500">Upload CV (PDF/TXT)</span>
               </label>
            </div>

            {/* Uploaded Files List */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                {uploadedFiles.map(file => (
                  <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200">
                    <div className="flex items-center space-x-2 overflow-hidden">
                      <FileText className="w-4 h-4 text-opinity-blue flex-shrink-0" />
                      <span className="text-xs text-gray-700 truncate">{file.name}</span>
                    </div>
                    <button onClick={() => removeFile(file.id)} className="text-gray-400 hover:text-red-500">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Text Area */}
            <div>
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Or paste LinkedIn profile text / notes here..."
                className="w-full h-32 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-opinity-blue focus:border-opinity-blue outline-none resize-none placeholder-gray-400"
              />
            </div>
          </div>
        </section>
      </div>

      <div className="p-6 border-t border-gray-100 bg-gray-50/50">
        <button
          onClick={handleSubmit}
          disabled={isAnalyzing}
          className={`w-full py-3 px-4 rounded-lg text-white font-medium shadow-md transition-all flex items-center justify-center space-x-2 ${
            isAnalyzing 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-opinity-black hover:bg-gray-800 active:transform active:scale-95'
          }`}
        >
          {isAnalyzing ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Check className="w-5 h-5" />
              <span>Start Analysis</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
