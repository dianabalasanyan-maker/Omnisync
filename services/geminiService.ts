
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeScheduleConflicts = async (newTasks: string, existingTasks: string) => {
  const prompt = `Analyze if the following new tasks overlap with existing ones. 
  Existing: ${existingTasks}
  New: ${newTasks}
  Return a clear assessment of conflicts and suggest a better time slot for conflicting items.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });
  return response.text;
};

export const extractTaskFromEmail = async (emailSnippet: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract a potential task from this email snippet: "${emailSnippet}". 
    Format the response as JSON with fields: title, description, suggestedTime (ISO), durationMinutes.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          suggestedTime: { type: Type.STRING },
          durationMinutes: { type: Type.NUMBER }
        },
        required: ["title", "description", "suggestedTime", "durationMinutes"]
      }
    }
  });
  
  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return null;
  }
};

export const extractGoalFromEmail = async (emailSnippet: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract a potential long-term goal and its first 3 logical steps from this email: "${emailSnippet}". 
    Format as JSON: { "title": "...", "targetDate": "YYYY-MM-DD", "steps": ["step1", "step2", "step3"] }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          targetDate: { type: Type.STRING },
          steps: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "targetDate", "steps"]
      }
    }
  });
  
  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return null;
  }
};

export const summarizeDiary = async (entries: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Summarize these diary entries into a weekly reflection: ${entries}`,
  });
  return response.text;
};
