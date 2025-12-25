import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, CandidateInput } from "../types";

const SYSTEM_INSTRUCTION = `
You are a senior technical recruiter at Opinity, a company known for its deep engineering culture and "no-nonsense" approach. 
Your role is to analyze candidate profiles for specific technical roles.

Core Evaluation Framework: "Opinity Trinity"
1. Technical Competence: Hard skills, depth of knowledge.
2. DevOps / Engineering Mindset: Automation first, infrastructure as code, reliability, pragmatism.
3. Growth Mindset & Ownership: Evidence of learning, side projects, leadership, taking responsibility.

Tone: Pragmatic, direct, engineer-to-engineer. No corporate fluff.
`;

export const analyzeCandidateWithGemini = async (
  candidate: CandidateInput,
  persona: string,
  targetSkills: string[]
): Promise<AnalysisResult> => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please set GEMINI_API_KEY environment variable.");
  }

  if (!candidate.text && !candidate.fileData) {
    throw new Error("No content to analyze. Please provide text or upload a file.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze this candidate for the role of: ${persona}.
    Target Skills: ${targetSkills.join(", ")}.

    Please provide a structured analysis including:
    1. A match score (0-100) based on the Opinity Trinity.
    2. A set of Trinity sub-scores (Technical, DevOps Mindset, Growth Mindset) out of 100.
    3. A brief summary of why they fit (or don't).
    4. Key strengths (bullet points).
    5. Risks or unknowns (missing info, red flags).
    6. Positive hiring signals detected (e.g., certifications, thesis, specific projects).
    7. A draft outreach message. The tone must be direct and human. "Hey [Name], I saw [X]...". Invite for coffee. No marketing speak. Label it as "Draft".

    Return the response in JSON format.
  `;

  // Prepare contents. If fileData exists (PDF/Image), use it. Otherwise use text.
  const parts: any[] = [{ text: prompt }];

  if (candidate.fileData) {
    parts.push({
      inlineData: {
        mimeType: candidate.fileData.mimeType,
        data: candidate.fileData.data
      }
    });
  }
  
  // Always include text if available, as it might be a paste or supplement
  if (candidate.text) {
    parts.push({ text: `Candidate Profile Text / Notes:\n${candidate.text}` });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash', // Correct model name
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.NUMBER },
            trinityScores: {
                type: Type.OBJECT,
                properties: {
                    technical: { type: Type.NUMBER },
                    devOpsMindset: { type: Type.NUMBER },
                    growthMindset: { type: Type.NUMBER }
                }
            },
            summary: { type: Type.STRING },
            strengths: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
            },
            risks: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
            },
            hiringSignals: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
            },
            outreachDraft: { type: Type.STRING }
          }
        }
      }
    });

    if (!response.text) {
        throw new Error("No response from AI");
    }

    const result = JSON.parse(response.text) as AnalysisResult;
    return result;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};