import { GoogleGenAI, Type } from "@google/genai";
import { CandidateProfile } from "../types";

export interface InterviewQuestion {
  category: 'technical' | 'behavioral' | 'situational';
  question: string;
  purpose: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export class AIEnhancedService {
  private ai: GoogleGenAI | null = null;

  constructor(apiKey?: string) {
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    }
  }

  async generateInterviewQuestions(
    candidateProfile: CandidateProfile,
    role: string,
    focusAreas: string[] = []
  ): Promise<InterviewQuestion[]> {
    if (!this.ai) throw new Error("AI service not initialized");

    const candidateContext = `
      Candidate: ${candidateProfile.name}
      Role: ${role}
      Experience: ${candidateProfile.text.substring(0, 500)}...
      Skills: ${focusAreas.join(', ')}
      Analysis Summary: ${candidateProfile.analysis?.summary || ''}
      Strengths: ${candidateProfile.analysis?.strengths.join(', ') || ''}
    `;

    const prompt = `
      Generate 8 interview questions for this candidate based on their profile and the target role.
      Include a mix of technical, behavioral, and situational questions.
      
      For each question, provide:
      - category (technical/behavioral/situational)
      - question text
      - purpose (what you're trying to assess)
      - difficulty (easy/medium/hard)
      
      Return as valid JSON array.
      
      Context:
      ${candidateContext}
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [{ text: prompt }] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                question: { type: Type.STRING },
                purpose: { type: Type.STRING },
                difficulty: { type: Type.STRING }
              }
            }
          }
        }
      });
      
      return JSON.parse(response.text);
    } catch (error) {
      console.error("Interview question generation failed:", error);
      throw error;
    }
  }

  async suggestImprovements(candidateProfile: CandidateProfile): Promise<string[]> {
    if (!this.ai) throw new Error("AI service not initialized");

    const prompt = `
      Based on this candidate's profile, suggest 5 specific improvements or areas for development:
      
      Candidate: ${candidateProfile.name}
      Analysis: ${JSON.stringify(candidateProfile.analysis, null, 2)}
      
      Return as a JSON array of strings.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [{ text: prompt }] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });
      
      return JSON.parse(response.text);
    } catch (error) {
      console.error("Improvement suggestions failed:", error);
      throw error;
    }
  }
}
