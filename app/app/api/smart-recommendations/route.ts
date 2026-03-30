
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { } = await request.json();

    // Get user's learning data (single-user app)
    const userCourses = await prisma.course.findMany({
      include: {
        progress: true,
        category: true,
      }
    });

    const userGoals = await prisma.goal.findMany({
      include: {
        category: true,
      }
    });

    // Analyze user's learning patterns
    const categoryProgress = userCourses.reduce((acc, course) => {
      const progress = course.progress?.[0]?.percentage || 0;
      const categoryName = course.category.name;
      if (!acc[categoryName]) {
        acc[categoryName] = { total: 0, completed: 0, avgProgress: 0 };
      }
      acc[categoryName].total += 1;
      if (progress >= 90) acc[categoryName].completed += 1;
      acc[categoryName].avgProgress += progress;
      return acc;
    }, {} as any);

    // Calculate average progress per category
    Object.keys(categoryProgress).forEach(cat => {
      categoryProgress[cat].avgProgress /= categoryProgress[cat].total;
    });

    const learningProfile = {
      totalCourses: userCourses.length,
      categories: Object.keys(categoryProgress),
      strongestCategory: Object.entries(categoryProgress).reduce((a, b) => 
        (a[1] as any).avgProgress > (b[1] as any).avgProgress ? a : b
      )?.[0] || 'JavaScript',
      completionRate: (userCourses.filter(c => c.isCompleted).length / userCourses.length * 100) || 0,
      activeGoals: userGoals.filter(g => !g.isCompleted).map(g => g.title),
      platforms: [...new Set(userCourses.map(c => c.platform))]
    };

    const messages = [
      {
        role: "system",
        content: `You are an AI learning advisor that provides personalized course recommendations for coding education.

        Respond in JSON format with the following structure:
        {
          "recommendations": [
            {
              "title": "Course title",
              "platform": "Udemy/FreeCodeCamp/YouTube",
              "category": "JavaScript/Python/Java/General",
              "reason": "Why this course is recommended",
              "difficulty": "Beginner/Intermediate/Advanced",
              "estimatedHours": 10,
              "priority": "High/Medium/Low"
            }
          ],
          "learningPath": {
            "title": "Suggested learning path name",
            "description": "Description of the learning path",
            "steps": ["Step 1", "Step 2", "Step 3"]
          },
          "insights": [
            "Insight 1 about their learning pattern",
            "Insight 2 about next steps"
          ]
        }

        Respond with raw JSON only. Do not include code blocks, markdown, or any other formatting.`
      },
      {
        role: "user",
        content: `Based on this learning profile, provide personalized recommendations:
        
        Learning Profile:
        - Total courses: ${learningProfile.totalCourses}
        - Categories studied: ${learningProfile.categories.join(', ')}
        - Strongest category: ${learningProfile.strongestCategory}
        - Completion rate: ${learningProfile.completionRate.toFixed(1)}%
        - Active goals: ${learningProfile.activeGoals.join(', ')}
        - Platforms used: ${learningProfile.platforms.join(', ')}
        
        Provide 5 specific course recommendations with realistic course names, a learning path, and insights about their progress.`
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
        max_tokens: 2000,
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
                    message: 'Analyzing your learning patterns...'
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
    console.error('Smart recommendations error:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}
