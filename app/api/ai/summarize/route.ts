import { NextRequest, NextResponse } from 'next/server';
import { formatMessagesForPrompt, getGeminiClient, type ChatContextMessage } from '@/lib/gemini';

interface SummarizeBody {
  scope?: 'channel' | 'thread';
  channelName?: string;
  messages?: ChatContextMessage[];
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SummarizeBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const scope = body.scope === 'thread' ? 'thread' : 'channel';
    const channelName = String(body.channelName || 'general').slice(0, 50);

    if (messages.length === 0) {
      return NextResponse.json(
        { error: 'At least one message is required to generate a summary.' },
        { status: 400 },
      );
    }

    const transcript = formatMessagesForPrompt(messages, 40);
    if (!transcript) {
      return NextResponse.json(
        { error: 'No valid message content found to summarize.' },
        { status: 400 },
      );
    }

    const ai = getGeminiClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an editorial workspace assistant summarizing team discussions. Be crisp, factual, and concise. Only state decisions, action items, or questions explicitly supported by the transcript; return empty arrays when none exist.',
      input: `Summarize this ${scope} discussion from #${channelName}:\n\n${transcript}`,
      generation_config: { thinking_level: 'minimal' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overview: {
              type: 'string',
              description: 'A 1-2 sentence executive summary of what was discussed.',
            },
            keyDecisions: {
              type: 'array',
              items: { type: 'string' },
              description: 'Concrete agreements or decisions reached (max 4 items).',
            },
            actionItems: {
              type: 'array',
              items: { type: 'string' },
              description: 'Clear next steps with owners if mentioned (max 4 items).',
            },
            openQuestions: {
              type: 'array',
              items: { type: 'string' },
              description: 'Unresolved questions needing follow-up (max 3 items).',
            },
          },
          required: ['overview', 'keyDecisions', 'actionItems', 'openQuestions'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return NextResponse.json(
        { error: 'Gemini returned an empty summary response.' },
        { status: 502 },
      );
    }

    const parsed = JSON.parse(raw);
    return NextResponse.json({ digest: parsed });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to summarize discussion.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
