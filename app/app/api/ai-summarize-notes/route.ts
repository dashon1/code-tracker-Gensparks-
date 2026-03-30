
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { noteId, content } = await request.json();

    const messages = [
      {
        role: "system",
        content: `You are an AI assistant that helps summarize coding education notes. Create concise, structured summaries that highlight key concepts, important points, and actionable takeaways.

        Respond in JSON format with the following structure:
        {
          "summary": "Brief overview of the notes",
          "keyPoints": ["Key point 1", "Key point 2", "Key point 3"],
          "concepts": ["Concept 1", "Concept 2"],
          "actionItems": ["Action item 1", "Action item 2"],
          "tags": ["tag1", "tag2", "tag3"]
        }

        Respond with raw JSON only. Do not include code blocks, markdown, or any other formatting.`
      },
      {
        role: "user",
        content: `Please summarize these learning notes and extract key information:

        ${content}

        Focus on programming concepts, learning objectives, and actionable insights.`
      }
    ];

    const response = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        stream: true,
        max_tokens: 1500,
        response_format: { type: "json_object" }
      }),
    });

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
      async start(controller) {
        let buffer = '';
        let partialRead = '';
        
        try {
          while (true) {
            const { done, value } = await reader?.read() || {};
            if (done) break;
            
            partialRead += decoder.decode(value, { stream: true });
            let lines = partialRead.split('\n');
            partialRead = lines.pop() || '';
            
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') {
                  const finalResult = JSON.parse(buffer);
                  
                  // Save the summary to the database if noteId is provided
                  if (noteId) {
                    try {
                      await prisma.note.update({
                        where: { id: noteId },
                        data: {
                          aiSummary: JSON.stringify(finalResult)
                        }
                      });
                    } catch (dbError) {
                      console.error('Database update error:', dbError);
                    }
                  }
                  
                  const finalData = JSON.stringify({
                    status: 'completed',
                    result: finalResult
                  });
                  controller.enqueue(encoder.encode(`data: ${finalData}\n\n`));
                  return;
                }
                try {
                  const parsed = JSON.parse(data);
                  buffer += parsed.choices?.[0]?.delta?.content || '';
                  const progressData = JSON.stringify({
                    status: 'processing',
                    message: 'Analyzing your notes...'
                  });
                  controller.enqueue(encoder.encode(`data: ${progressData}\n\n`));
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('AI summarize notes error:', error);
    return NextResponse.json(
      { error: 'Failed to summarize notes' },
      { status: 500 }
    );
  }
}
