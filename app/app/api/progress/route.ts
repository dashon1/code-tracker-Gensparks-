
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      courseId,
      percentage,
      timeSpent,
      notes,
    } = body;

    const progress = await prisma.progress.create({
      data: {
        courseId,
        percentage: parseFloat(percentage),
        timeSpent: timeSpent ? parseFloat(timeSpent) : null,
        notes,
        lastSession: new Date(),
      },
      include: {
        course: {
          include: {
            category: true,
          },
        },
      },
    });

    // Update course completion status if 100%
    if (parseFloat(percentage) >= 100) {
      await prisma.course.update({
        where: { id: courseId },
        data: { 
          isCompleted: true,
          completedAt: new Date(),
        },
      });
    }

    return NextResponse.json(progress);
  } catch (error) {
    console.error('Error creating progress entry:', error);
    return NextResponse.json({ error: 'Failed to create progress entry' }, { status: 500 });
  }
}
