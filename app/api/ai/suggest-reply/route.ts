import { NextRequest, NextResponse } from 'next/server';
import { formatMessagesForPrompt, getGeminiClient, type ChatContextMessage } from '@/lib/gemini';

interface SuggestReplyBody {
  channelName?: string;
  tone?: 'concise' | 'clarifying' | 'action';
  draft?: string;
  messages?: ChatContextMessage[];
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SuggestReplyBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const channelName = String(body.channelName || 'general').slice(0, 50);
    const tone =
      body.tone === 'clarifying' || body.tone === 'action' ? body.tone : 'concise';
    const currentDraft = String(body.draft || '').trim().slice(0, 500);

    if (messages.length === 0) {
      return NextResponse.json(
        { error: 'Need recent conversation messages to suggest replies.' },
        { status: 400 },
      );
    }

    const transcript = formatMessagesForPrompt(messages, 20);
    const toneInstruction =
      tone === 'clarifying'
        ? 'Focus on thoughtful clarifying questions that unblock ambiguity.'
        : tone === 'action'
          ? 'Focus on concrete next steps, ownership, and moving the work forward.'
          : 'Keep each reply brief, direct, and natural for team chat.';

    const draftNote = currentDraft
      ? `\nThe user has started typing a rough draft: "${currentDraft}". Incorporate or polish their intent if helpful.`
      : '';

    const ai = getGeminiClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You draft natural, human-sounding team chat replies in #${channelName}. ${toneInstruction} Never sound robotic or overly formal. Return exactly 3 distinct reply options.`,
      input: `Recent conversation:\n${transcript}${draftNote}\n\nProvide 3 suggested replies the user could send next.`,
      generation_config: { thinking_level: 'minimal' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            suggestions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: {
                    type: 'string',
                    description: '2-3 word intent label (e.g. Confirm timeline, Ask scope).',
                  },
                  text: {
                    type: 'string',
                    description: 'Ready-to-send reply message under 240 characters.',
                  },
                },
                required: ['label', 'text'],
              },
            },
          },
          required: ['suggestions'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return NextResponse.json(
        { error: 'Gemini returned no reply suggestions.' },
        { status: 502 },
      );
    }

    const parsed = JSON.parse(raw) as { suggestions?: Array<{ label: string; text: string }> };
    const suggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : [];
    return NextResponse.json({ suggestions });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate reply suggestions.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
