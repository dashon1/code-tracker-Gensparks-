
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Get overall statistics
    const totalCourses = await prisma.course.count();
    const completedCourses = await prisma.course.count({
      where: { isCompleted: true },
    });

    // Calculate total hours and average progress
    const courses = await prisma.course.findMany({
      include: {
        progress: {
          orderBy: { lastSession: 'desc' },
          take: 1,
        },
      },
    });

    const totalHours = courses.reduce((sum, course) => {
      return sum + (course?.duration || 0);
    }, 0);

    const averageProgress = courses.length > 0 
      ? courses.reduce((sum, course) => {
          const latestProgress = course?.progress?.[0];
          return sum + (latestProgress?.percentage || 0);
        }, 0) / courses.length
      : 0;

    // Get active goals count
    const activeGoals = await prisma.goal.count({
      where: { isCompleted: false },
    });

    // Get recent activity (courses with recent progress updates)
    const recentActivity = await prisma.course.findMany({
      include: {
        category: true,
        progress: {
          orderBy: { lastSession: 'desc' },
          take: 1,
        },
      },
      where: {
        progress: {
          some: {},
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: 5,
    });

    // Get progress by category
    const progressByCategory = await prisma.category.findMany({
      include: {
        courses: {
          include: {
            progress: {
              orderBy: { lastSession: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    const categoryStats = progressByCategory?.map((category) => {
      const courses = category?.courses || [];
      const totalCourses = courses.length;
      const completedCourses = courses.filter((c) => c?.isCompleted).length;
      const averageProgress = courses.length > 0
        ? courses.reduce((sum, course) => {
            const latestProgress = course?.progress?.[0];
            return sum + (latestProgress?.percentage || 0);
          }, 0) / courses.length
        : 0;

      return {
        category: category?.name,
        color: category?.color,
        totalCourses,
        completedCourses,
        averageProgress: Math.round(averageProgress),
      };
    }) || [];

    const dashboardData = {
      totalCourses,
      completedCourses,
      totalHours: Math.round(totalHours * 10) / 10,
      averageProgress: Math.round(averageProgress),
      activeGoals,
      recentActivity,
      categoryStats,
    };

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
