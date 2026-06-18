/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

// Ensure the API key is set safely; fallback to direct prompt guidance
if (!process.env.GEMINI_API_KEY) {
  console.warn('⚡ Warning: GEMINI_API_KEY is not defined in the environment variables.');
}

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// 1. Live Check API
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Real-time Expense Categorizer API
app.post('/api/categorize', async (req: Request, res: Response) => {
  try {
    const { rawText } = req.body;
    if (!rawText || typeof rawText !== 'string' || rawText.trim().length === 0) {
      res.status(400).json({ error: 'Please supply a raw bank account statement string.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
      res.status(500).json({
        error: "Missing API Key. Please add your GEMINI_API_KEY inside the 'Settings > Secrets' panel first.",
        devAdvice: "GEMINI_API_KEY must be entered in the Secrets pane."
      });
      return;
    }

    const currentYear = new Date().getFullYear();
    const systemPrompt = `You are an expert bank account statement transaction parser. Your job is to extract, clean, and categorize transactions from raw unstructured bank/credit statement text.
Analyze the input text carefully. Standardize dates to ISO format YYYY-MM-DD. Since statements usually only specify day and month (e.g. "01/15" or "Mar 18"), assume the current year is ${currentYear} unless a specific year is explicitly stated or can be confidently derived from statement headers.
Classify every transaction into exactly one of these categories:
- 'Food & Dining' (restaurants, takeaways, fast food, coffee shops, bars)
- 'Shopping & Retail' (clothing, electronics, Amazon general shopping, retail stores)
- 'Groceries' (supermarkets, Whole Foods, Safeway, local food markets)
- 'Utilities & Bills' (phone bill, internet, power, water, insurance premium, subscription software)
- 'Housing & Rent' (apartment lease, mortgage payoffs, housing association fees)
- 'Auto & Transport' (gas, fuel, parking, tollways, ride-sharing, trains, busses, vehicle insurance)
- 'Entertainment & Leisure' (theatres, theme parks, steam games, video consoles, movies, concerts)
- 'Healthcare & Medical' (pharmacy, doctors, clinics, dentistry, medical insurances)
- 'Travel & Hospitality' (flight booking, hotels, Airbnb leases, vacation rentals)
- 'Income & Salary' (direct payroll drops, transfers in, check deposits, mobile deposits, incoming cashouts)
- 'Other / Uncategorized' (unknown transfers, wire actions, any unidentifiable descriptions)`;

    const promptMessage = `Extract all transactions from the following raw statement text:\n\n${rawText}`;

    // Use Gemini 3.5 Flash for basic textual classification and parsing task
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptMessage,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.1, // low temperature for precise classification
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          description: "List of parsed transactions from the bank statement.",
          items: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING, description: "Extract date. Conform to YYYY-MM-DD format. Infer year (usually 2026)." },
              description: { type: Type.STRING, description: "Raw original line item description as seen in statement." },
              merchant: { type: Type.STRING, description: "Normalized, clean, readable brand/merchant/depositor name." },
              amount: { type: Type.NUMBER, description: "Absolute positive numerical value, e.g. 14.50 (not negative or containing currency symbols)." },
              type: { type: Type.STRING, description: "Either 'expense' for money outflow, or 'income' for deposits or paychecks." },
              category: { 
                type: Type.STRING, 
                description: "Must match standard category list exactly."
              },
              confidence: { type: Type.NUMBER, description: "Reasonable estimation of categorization confidence (0.00 to 1.00)." },
              explanation: { type: Type.STRING, description: "Short rationale for picking the category or translating the description." }
            },
            required: ["date", "description", "merchant", "amount", "type", "category", "confidence", "explanation"]
          }
        }
      }
    });

    const parsedDataString = response.text?.trim() || '[]';
    const parsedTransactions = JSON.parse(parsedDataString);

    res.json({
      success: true,
      transactions: parsedTransactions,
      rawDataLength: rawText.length,
    });
  } catch (error: any) {
    console.error('Statement parse error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'An unexpected error occurred during statement processing.',
    });
  }
});

// 3. Conversational Budget Advisor API
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, transactions } = req.body;
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: 'Please supply a list of chat message objects.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
      res.status(500).json({
        error: "Missing API Key. Please add your GEMINI_API_KEY in the 'Settings > Secrets' panel first.",
      });
      return;
    }

    const txContextString = transactions && Array.isArray(transactions) && transactions.length > 0
      ? JSON.stringify(transactions.map((t: any) => ({
          date: t.date,
          merchant: t.merchant,
          amount: t.amount,
          type: t.type,
          category: t.category
        })), null, 2)
      : 'No active transactions loaded in current statement yet.';

    const systemInstruction = `You are a sleek, highly skilled Personal Wealth & Budget Advisor AI.
You have access to the user's parsed transaction records listed below.

USER TRANSACTION DATA CONTEXT:
\`\`\`json
${txContextString}
\`\`\`

GUIDELINES:
1. Support spending trends analysis, savings advice, budget warnings, expense audits.
2. Be brief, specific, and direct. Use bullet points and simple bold markdown to highlight key takeaways.
3. If they ask questions like "how much did I spend in Groceries?", perform mental sums on the provided data context and display the calculated sum. Speak confidently and objectively about the transactions.
4. Give actionable saving recommendations (e.g. cut subscriptions, watch dining frequency) with professional warmth.
5. Never state you are an AI model unless directly queried. Keep the discussion entirely focused on personal finance insights.`;

    // Map conversation array to Gemini chat part
    const chatParts: any[] = [];
    
    // Feed previous messages as context
    messages.slice(-8).forEach((m: any) => {
      chatParts.push({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      });
    });

    // Make sure there is at least one message part at the end
    if (chatParts.length === 0) {
      chatParts.push({
        role: 'user',
        parts: [{ text: 'Hello!' }]
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: chatParts,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({
      success: true,
      answer: response.text || "I processed your request but didn't generate any advice. Please rephrase your query.",
    });
  } catch (error: any) {
    console.error('Advisor chat error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'An error occurred while compiling AI advisor feedback.',
    });
  }
});

// Vite Middleware for static assets & hot reload bypass
async function serveApp() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Bank Statement Dashboard backend running on http://0.0.0.0:${PORT}`);
  });
}

serveApp();
