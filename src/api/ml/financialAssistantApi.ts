// src/ml/financialAssistantApi.ts
import { getMLFinancialData, cleanMLResponse, getMLLocalResponse } from './mlUtils';


export const GEMINI_API_KEY = 'AIzaSyApx9SBtD0lZ_gpn7TyaCbsfz_QS4izKO0';
export const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent';

export const askMLAlgorithm = async (question: string) => {
  try {
    const mlData = getMLFinancialData();

    const prompt = `Ты - AI финансовый аналитик. Данные для анализа: ${JSON.stringify(mlData)}. Вопрос: ${question}`;

    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 600 }
      })
    });

    if (response.ok) {
      const data = await response.json();
      return cleanMLResponse(data.candidates[0].content.parts[0].text);
    } else {
      return getMLLocalResponse(question);
    }
  } catch (error) {
    return getMLLocalResponse(question);
  }
};
