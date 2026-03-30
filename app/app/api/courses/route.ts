
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const platform = searchParams.get('platform');
    
    const courses = await prisma.course.findMany({
      where: {
        ...(categoryId && categoryId !== 'all' ? { categoryId } : {}),
        ...(platform && platform !== 'all' ? { platform: platform as any } : {}),
      },
      include: {
        category: true,
        progress: {
          orderBy: { lastSession: 'desc' },
          take: 1,
        },
        notes: {
          where: { isBookmark: true },
          take: 3,
        },
        _count: {
          select: { progress: true, notes: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      platform,
      platformUrl,
      instructor,
      duration,
      categoryId,
      difficulty,
    } = body;

    const course = await prisma.course.create({
      data: {
        title,
        description,
        platform,
        platformUrl,
        instructor,
        duration: duration ? parseFloat(duration) : null,
        categoryId,
        difficulty,
      },
      include: {
        category: true,
        progress: true,
        notes: true,
      },
    });

    return NextResponse.json(course);
  } catch (error) {
    console.error('Error creating course:', error);
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 });
  }
}
