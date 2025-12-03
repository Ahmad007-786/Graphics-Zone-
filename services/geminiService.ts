import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Safely initialize the AI client only if the key exists to avoid immediate crash on start
const getAIClient = () => {
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

export const generateTagline = async (): Promise<string> => {
  const ai = getAIClient();
  if (!ai) {
    return "Your Vision, Our Creation (Default)";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "Create a short, punchy, catchy, 5-word maximum tagline for a printing and flex signboard company called 'Graphics Zone'. Return only the tagline text, no quotes.",
    });
    return response.text.trim();
  } catch (error) {
    console.error("Failed to generate tagline:", error);
    return "Printing Excellence Defined";
  }
};

export const analyzeInvoice = async (items: any[]): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "";

  try {
    const prompt = `
      Analyze this invoice data for a printing shop (Graphics Zone) and provide a short, friendly thank you note to the customer that mentions the scale of their order.
      Items: ${JSON.stringify(items)}
      Keep it under 20 words.
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    return "Thank you for your business!";
  }
};