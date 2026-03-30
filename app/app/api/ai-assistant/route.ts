
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { question, context } = await request.json();

    // Get user's learning data for context (single-user app)
    const userCourses = await prisma.course.findMany({
      include: {
        progress: true,
        notes: true,
        category: true,
      }
    });

    const userGoals = await prisma.goal.findMany({
      include: {
        category: true,
      }
    });

    // Build context for AI
    const learningContext = {
      totalCourses: userCourses.length,
      completedCourses: userCourses.filter(c => c.isCompleted).length,
      activeCategories: [...new Set(userCourses.map(c => c.category.name))],
      recentProgress: userCourses.slice(0, 5),
      activeGoals: userGoals.filter(g => !g.isCompleted),
    };

    const messages = [
      {
        role: "system",
        content: `You are an AI learning assistant for CodeTracker, helping users with their coding education journey. 
        
        User's Learning Context:
        - Total courses: ${learningContext.totalCourses}
        - Completed courses: ${learningContext.completedCourses}
        - Active categories: ${learningContext.activeCategories.join(', ')}
        - Active goals: ${learningContext.activeGoals.length}
        
        Provide helpful, encouraging, and actionable advice about coding education, learning strategies, and progress optimization. Be specific and reference their actual progress when relevant.`
      },
      {
        role: "user",
        content: question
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
        max_tokens: 1000,
      }),
    });

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        
        try {
          while (true) {
            const { done, value } = await reader?.read() || {};
            if (done) break;
            const chunk = decoder.decode(value);
            controller.enqueue(encoder.encode(chunk));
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
    console.error('AI Assistant error:', error);
    return NextResponse.json(
      { error: 'Failed to get AI response' },
      { status: 500 }
    );
  }
}
