import { GoogleGenAI } from "@google/genai";

// NOTE: In a production app, never expose keys on the client. 
// This is for the requested standalone demo.
// The user should set this in the Settings panel or via environment variable.
let apiKey = process.env.API_KEY || ''; 

export const setApiKey = (key: string) => {
  apiKey = key;
};

export const getGeminiAnalysis = async (prompt: string, systemInstruction: string): Promise<string> => {
  if (!apiKey) {
    throw new Error("请在设置中配置 Gemini API Key");
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      }
    });
    
    return response.text || "无法生成分析结果。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("AI 服务暂时不可用，请检查网络或 Key。");
  }
};
