import { NextRequest, NextResponse } from 'next/server';
import { processWithDeepSeek } from '@/lib/deepseek';
import { ProcessConversationSchema, ProcessedConversationSchema } from '@/lib/schemas';
import { SYSTEM_PROMPT, COMBINED_PROCESSING_PROMPT, validateConversation } from '@/lib/ai-prompts';
import { extractConversationFromUrl } from '@/lib/url-processor';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validation = ProcessConversationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { conversation, url } = validation.data;

    let conversationText: string;

    if (url) {
      // Process URL to extract conversation
      try {
        conversationText = await extractConversationFromUrl(url);
      } catch (error) {
        return NextResponse.json(
          { error: `Failed to extract conversation from URL: ${error instanceof Error ? error.message : 'Unknown error'}` },
          { status: 400 }
        );
      }
    } else if (conversation) {
      conversationText = conversation;
    } else {
      return NextResponse.json(
        { error: 'Either conversation text or URL must be provided' },
        { status: 400 }
      );
    }

    console.log('Conversation text preview:', conversationText.substring(0, 500));
    console.log('Conversation length:', conversationText.length);
    
    if (!validateConversation(conversationText)) {
      console.log('Validation failed for conversation');
      return NextResponse.json(
        { error: `Invalid conversation format. Extracted ${conversationText.length} characters. Preview: ${conversationText.substring(0, 200)}` },
        { status: 400 }
      );
    }

    const prompt = COMBINED_PROCESSING_PROMPT(conversationText);
    const rawResponse = await processWithDeepSeek(prompt, SYSTEM_PROMPT);

    let processedData;
    try {
      // Clean the response by removing any markdown formatting
      let cleanedResult = rawResponse.trim();
      if (cleanedResult.startsWith('```json')) {
        cleanedResult = cleanedResult.replace(/```json\s*/, '').replace(/```\s*$/, '');
      } else if (cleanedResult.startsWith('```')) {
        cleanedResult = cleanedResult.replace(/```\s*/, '').replace(/```\s*$/, '');
      }

      console.log('Cleaned response for parsing:', cleanedResult);
      processedData = JSON.parse(cleanedResult);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      console.error('Raw response:', rawResponse);
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }

    const outputValidation = ProcessedConversationSchema.safeParse(processedData);
    if (!outputValidation.success) {
      console.error('Invalid AI output format:', outputValidation.error);
      return NextResponse.json(
        { error: 'Invalid response format from AI. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: outputValidation.data,
      meta: {
        processed_at: new Date().toISOString(),
        conversation_length: conversationText.length,
        source: url ? 'url' : 'text',
      }
    });

  } catch (error) {
    console.error('Processing error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'ChatGPT Conversation Processor API'
  });
} 