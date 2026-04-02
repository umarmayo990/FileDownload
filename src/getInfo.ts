import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function getInfo() {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "What is the website https://zampc.vercel.app/ about? Can you describe its features, design, and any APIs it might use?",
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  console.log(response.text);
}

getInfo();
