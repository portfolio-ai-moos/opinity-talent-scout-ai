import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Papa from 'papaparse';
import { CandidateProfile, AnalysisResult } from '../types';
import { format } from 'date-fns';

export class ExportImportService {
  // Export candidates to CSV
  static exportToCSV(candidates: CandidateProfile[]): void {
    const csvData = candidates.map(candidate => ({
      ID: candidate.id,
      Name: candidate.name,
      Status: candidate.status,
      Persona: candidate.personaApplied,
      MatchScore: candidate.analysis?.matchScore || '',
      TechnicalScore: candidate.analysis?.trinityScores.technical || '',
      DevOpsScore: candidate.analysis?.trinityScores.devOpsMindset || '',
      GrowthScore: candidate.analysis?.trinityScores.growthMindset || '',
      Summary: candidate.analysis?.summary || '',
      Strengths: candidate.analysis?.strengths.join('; ') || '',
      Risks: candidate.analysis?.risks.join('; ') || '',
      Location: candidate.location || '',
      Source: candidate.source || '',
      Tags: candidate.tags?.join(', ') || '',
      Date: format(new Date(candidate.timestamp), 'yyyy-MM-dd HH:mm')
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `candidates_${format(new Date(), 'yyyyMMdd_HHmmss')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Export candidates to JSON
  static exportToJSON(candidates: CandidateProfile[]): void {
    const dataStr = JSON.stringify(candidates, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `candidates_${format(new Date(), 'yyyyMMdd_HHmmss')}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Export single candidate to PDF
  static async exportCandidateToPDF(candidate: CandidateProfile, elementId?: string): Promise<void> {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    let yPosition = 30;

    // Helper function to add text with word wrap
    const addText = (text: string, fontSize: number = 12, isBold: boolean = false) => {
      if (isBold) pdf.setFont('helvetica', 'bold');
      else pdf.setFont('helvetica', 'normal');
      
      pdf.setFontSize(fontSize);
      const lines = pdf.splitTextToSize(text, pageWidth - 2 * margin);
      
      // Check if we need a new page
      if (yPosition + (lines.length * fontSize * 0.35) > pdf.internal.pageSize.getHeight() - margin) {
        pdf.addPage();
        yPosition = 30;
      }
      
      pdf.text(lines, margin, yPosition);
      yPosition += lines.length * fontSize * 0.35 + 5;
    };

    // Header
    pdf.setFontSize(20);
    pdf.text('Candidate Analysis Report', margin, 20);
    
    // Candidate Info
    addText(`Name: ${candidate.name}`, 14, true);
    addText(`Status: ${candidate.status}`);
    addText(`Persona: ${candidate.personaApplied}`);
    addText(`Date: ${format(new Date(candidate.timestamp), 'PPP')}`);
    
    if (candidate.location) addText(`Location: ${candidate.location}`);
    if (candidate.source) addText(`Source: ${candidate.source}`);
    if (candidate.tags?.length) addText(`Tags: ${candidate.tags.join(', ')}`);

    // Analysis Results
    if (candidate.analysis) {
      addText('\nMatch Score', 14, true);
      addText(`${candidate.analysis.matchScore}/100`);
      
      // Trinity Scores
      addText('\nTrinity Scores', 14, true);
      addText(`Technical: ${candidate.analysis.trinityScores.technical}/100`);
      addText(`DevOps Mindset: ${candidate.analysis.trinityScores.devOpsMindset}/100`);
      addText(`Growth Mindset: ${candidate.analysis.trinityScores.growthMindset}/100`);
      
      // Summary
      addText('\nSummary', 14, true);
      addText(candidate.analysis.summary);
      
      // Strengths
      if (candidate.analysis.strengths.length) {
        addText('\nStrengths', 14, true);
        candidate.analysis.strengths.forEach(strength => {
          addText(`• ${strength}`);
        });
      }
      
      // Risks
      if (candidate.analysis.risks.length) {
        addText('\nRisks', 14, true);
        candidate.analysis.risks.forEach(risk => {
          addText(`• ${risk}`);
        });
      }
      
      // Hiring Signals
      if (candidate.analysis.hiringSignals.length) {
        addText('\nHiring Signals', 14, true);
        candidate.analysis.hiringSignals.forEach(signal => {
          addText(`• ${signal}`);
        });
      }
      
      // Outreach Draft
      if (candidate.analysis.outreachDraft) {
        addText('\nOutreach Draft', 14, true);
        addText(candidate.analysis.outreachDraft);
      }
    }

    // Save the PDF
    pdf.save(`candidate_${candidate.name.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.pdf`);
  }

  // Import candidates from CSV
  static async importFromCSV(file: File): Promise<any[]> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(results.data);
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  // Import candidates from JSON
  static async importFromJSON(file: File): Promise<CandidateProfile[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          resolve(data);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  // Generate bulk import template
  static generateImportTemplate(): void {
    const template = [
      {
        name: 'John Doe',
        text: 'Resume text or candidate information here...',
        location: 'San Francisco, CA',
        source: 'LinkedIn',
        tags: 'senior, cloud, aws'
      }
    ];

    const csv = Papa.unparse(template);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'candidate_import_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
