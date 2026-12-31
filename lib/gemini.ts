import { GoogleGenAI } from '@google/genai';

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });
  }
  return cachedClient;
}

export interface ChatContextMessage {
  authorName: string;
  text: string;
  timestamp?: string;
}

export function formatMessagesForPrompt(messages: ChatContextMessage[], maxMessages = 35): string {
  const slice = messages.slice(-maxMessages);
  return slice
    .map((m) => {
      const cleanAuthor = String(m.authorName || 'Teammate').slice(0, 60);
      const cleanText = String(m.text || '').trim().slice(0, 1200);
      const prefix = m.timestamp ? `[${m.timestamp}] ` : '';
      return `${prefix}${cleanAuthor}: ${cleanText}`;
    })
    .filter((line) => line.length > 0)
    .join('\n');
}
