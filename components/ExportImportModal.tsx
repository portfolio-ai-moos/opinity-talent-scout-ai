import React, { useRef } from 'react';
import { X, Download, Upload, FileText, FileSpreadsheet } from 'lucide-react';
import { CandidateProfile } from '../types';
import { ExportImportService } from '../services/exportImportService';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidates: CandidateProfile[];
  onImport: (candidates: any[]) => void;
}

const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  candidates,
  onImport
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      let importedData: any[] = [];
      
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        importedData = await ExportImportService.importFromJSON(file);
      } else if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        importedData = await ExportImportService.importFromCSV(file);
      } else {
        alert('Please upload a CSV or JSON file');
        return;
      }

      onImport(importedData);
      onClose();
    } catch (error) {
      alert('Failed to import file. Please check the format and try again.');
      console.error('Import error:', error);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExportPDF = async () => {
    if (candidates.length === 0) {
      alert('No candidates to export');
      return;
    }
    
    // For demo, export the first candidate. In production, you might want to show a selector
    await ExportImportService.exportCandidateToPDF(candidates[0]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Export & Import</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Export Section */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Export Candidates</h3>
            <div className="space-y-2">
              <button
                onClick={() => ExportImportService.exportToCSV(candidates)}
                disabled={candidates.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Export as CSV
              </button>
              <button
                onClick={() => ExportImportService.exportToJSON(candidates)}
                disabled={candidates.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileText className="w-4 h-4" />
                Export as JSON
              </button>
              <button
                onClick={handleExportPDF}
                disabled={candidates.length === 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                Export PDF Report
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Import Candidates</h3>
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-opinity-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Upload className="w-4 h-4" />
                Import from File
              </button>
              <button
                onClick={() => ExportImportService.generateImportTemplate()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Template
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Supports CSV and JSON formats
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportImportModal;
