
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { } = await request.json();

    // Get comprehensive user data (single-user app)
    const userCourses = await prisma.course.findMany({
      include: {
        progress: true,
        notes: true,
        category: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const userGoals = await prisma.goal.findMany({
      include: {
        category: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calculate detailed analytics
    const analytics = {
      totalCourses: userCourses.length,
      completedCourses: userCourses.filter(c => c.isCompleted).length,
      avgProgress: userCourses.reduce((sum, c) => 
        sum + (c.progress?.[0]?.percentage || 0), 0
      ) / userCourses.length || 0,
      totalHoursStudied: userCourses.reduce((sum, c) => 
        sum + (c.progress?.[0]?.timeSpent || 0), 0
      ),
      categoryBreakdown: userCourses.reduce((acc, c) => {
        acc[c.category.name] = (acc[c.category.name] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      platformUsage: userCourses.reduce((acc, c) => {
        acc[c.platform] = (acc[c.platform] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      goalCompletion: {
        total: userGoals.length,
        completed: userGoals.filter(g => g.isCompleted).length,
        overdue: userGoals.filter(g => !g.isCompleted && g.targetDate && new Date(g.targetDate) < new Date()).length
      },
      recentActivity: userCourses.slice(0, 10).map(c => ({
        title: c.title,
        category: c.category.name,
        progress: c.progress?.[0]?.percentage || 0,
        platform: c.platform
      })),
      learningStreak: calculateLearningStreak(userCourses),
    };

    const messages = [
      {
        role: "system",
        content: `You are an AI learning analytics expert that provides deep insights into coding education progress.

        Respond in JSON format with the following structure:
        {
          "insights": [
            {
              "type": "strength" | "improvement" | "trend" | "recommendation",
              "title": "Insight title",
              "description": "Detailed insight description",
              "actionable": true/false,
              "priority": "High/Medium/Low"
            }
          ],
          "learningPattern": {
            "type": "Consistent/Sporadic/Intensive/Balanced",
            "description": "Description of learning pattern",
            "effectiveness": "High/Medium/Low"
          },
          "achievements": [
            {
              "title": "Achievement title",
              "description": "What they accomplished",
              "category": "progress/consistency/diversity/completion"
            }
          ],
          "nextSteps": [
            "Specific actionable step 1",
            "Specific actionable step 2",
            "Specific actionable step 3"
          ],
          "weeklyGoal": {
            "title": "Suggested weekly goal",
            "description": "Specific achievable goal for this week",
            "metrics": "How to measure success"
          }
        }

        Respond with raw JSON only. Do not include code blocks, markdown, or any other formatting.`
      },
      {
        role: "user",
        content: `Analyze this learning data and provide comprehensive insights:

        Learning Analytics:
        - Total courses: ${analytics.totalCourses}
        - Completed courses: ${analytics.completedCourses}
        - Average progress: ${analytics.avgProgress.toFixed(1)}%
        - Total hours studied: ${analytics.totalHoursStudied}
        - Category breakdown: ${JSON.stringify(analytics.categoryBreakdown)}
        - Platform usage: ${JSON.stringify(analytics.platformUsage)}
        - Goals: ${analytics.goalCompletion.completed}/${analytics.goalCompletion.total} completed, ${analytics.goalCompletion.overdue} overdue
        - Learning streak: ${analytics.learningStreak} days
        - Recent activity: ${JSON.stringify(analytics.recentActivity.slice(0, 5))}

        Provide detailed insights about their learning patterns, strengths, areas for improvement, and specific actionable recommendations.`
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
        max_tokens: 2500,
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
                    result: finalResult,
                    analytics: analytics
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
    console.error('Progress insights error:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}

function calculateLearningStreak(courses: any[]): number {
  // Simple streak calculation based on course creation dates
  if (courses.length === 0) return 0;
  
  const dates = courses
    .map(c => new Date(c.createdAt).toDateString())
    .sort()
    .reverse();
  
  let streak = 0;
  let currentDate = new Date().toDateString();
  
  for (const date of dates) {
    if (date === currentDate) {
      streak++;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      currentDate = yesterday.toDateString();
    } else {
      break;
    }
  }
  
  return streak;
}
