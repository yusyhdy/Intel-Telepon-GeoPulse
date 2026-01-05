
import { GoogleGenAI, Type } from "@google/genai";
import { PhoneReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzePhoneNumber = async (phoneNumber: string): Promise<PhoneReport> => {
  const prompt = `Analyze this international phone number: ${phoneNumber}. 
  Provide accurate metadata based on its prefix. Estimate approximate central coordinates (lat/lng) for the region.
  Provide 'localInsights' as a descriptive text about the region/country the number originates from in Indonesian language.
  Evaluate technical details like estimated carrier and line type.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isValid: { type: Type.BOOLEAN },
          phoneNumber: { type: Type.STRING },
          country: { type: Type.STRING },
          region: { type: Type.STRING },
          carrier: { type: Type.STRING },
          timeZone: { type: Type.STRING },
          latitude: { type: Type.NUMBER },
          longitude: { type: Type.NUMBER },
          riskScore: { type: Type.NUMBER },
          technicalDetails: {
            type: Type.OBJECT,
            properties: {
              prefix: { type: Type.STRING },
              lineType: { type: Type.STRING },
              connectionType: { type: Type.STRING },
            },
            required: ['prefix', 'lineType', 'connectionType']
          },
          localInsights: { type: Type.STRING }
        },
        required: ['isValid', 'phoneNumber', 'country', 'region', 'carrier', 'latitude', 'longitude', 'localInsights']
      }
    }
  });

  try {
    const data = JSON.parse(response.text);
    return data as PhoneReport;
  } catch (err) {
    console.error("Failed to parse Gemini response", err);
    throw new Error("Gagal menganalisis nomor telepon.");
  }
};

export const getRegionalSearch = async (region: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Berikan informasi terbaru tentang infrastruktur telekomunikasi dan lokasi umum di wilayah ${region}.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};
