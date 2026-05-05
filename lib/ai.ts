'use client';

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

export async function parseFinancialInput(input: string) {
  const prompt = `Extract financial data from this natural language input: "${input}". 
Current date: ${new Date().toISOString()}.
Return a JSON object with amount (number), category (one of Food, Transport, Shopping, Bills, Investment, Savings, Mutual Funds, Others, Income), type (income or expense), description (string), and date (ISO string).`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          amount: { type: Type.NUMBER },
          category: { 
            type: Type.STRING,
            enum: ["Food", "Transport", "Shopping", "Bills", "Investment", "Savings", "Mutual Funds", "Others", "Income"]
          },
          type: { 
            type: Type.STRING, 
            enum: ["income", "expense"]
          },
          description: { type: Type.STRING },
          date: { type: Type.STRING }
        },
        required: ["amount", "category", "type", "date"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("AI parsing error:", e);
    throw new Error("Failed to parse financial input");
  }
}

export async function getFinancialInsights(transactions: any[]) {
  if (transactions.length === 0) return "Mulai catat transaksi untuk mendapatkan insight!";

  const dataString = JSON.stringify(transactions.slice(0, 20));
  const prompt = `Analisis transaksi keuangan ini dan berikan 2-3 insight singkat dalam Bahasa Indonesia yang sangat to-the-point dan santai.
PENTING: Jangan gunakan format markdown seperti asteris (**) atau bolding. Berikan teks polos saja.
Transaksi: ${dataString}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "text/plain"
    }
  });

  return response.text || "Unable to generate insights.";
}

export async function getFinancialProfile(transactions: any[]) {
  if (transactions.length < 5) return null;

  const dataString = JSON.stringify(transactions.slice(0, 30));
  const prompt = `Analisis transaksi ini dan tentukan profil perilaku keuangan user. 
Gunakan label: [Impulse Spender, Controlled Spender, Inconsistent Saver, Overspending Lifestyle].
Kembalikan objek JSON dalam Bahasa Indonesia:
- label (salah satu label di atas)
- explanation (maksimal 15 kata, jangan gunakan asteris atau bolding)
- trait (satu ciri khas yang menonjol)
Transaksi: ${dataString}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateAIBudget(transactions: any[]) {
  const categories = ["Food", "Transport", "Shopping", "Bills", "Investment", "Savings", "Mutual Funds", "Others"];
  const dataString = JSON.stringify(transactions.slice(0, 50));
  const prompt = `Berdasarkan transaksi ini, sarankan limit budget bulanan untuk kategori: ${categories.join(', ')}. 
Targetkan efisiensi 10% dari rata-rata pengeluaran.
Kembalikan JSON objek dengan keys kategori dan value angka budget.
PENTING: Pastikan menyertakan saran untuk 'Investment', 'Savings', dan 'Mutual Funds' meskipun data historisnya sedikit.
PENTING: Jangan gunakan asteris atau bolding di kunci maupun nilai.
Transaksi: ${dataString}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text || "{}");
}
