
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      categoryId,
      targetDate,
      priority,
      isCompleted,
      completedAt,
    } = body;

    const goal = await prisma.goal.update({
      where: { id: params.id },
      data: {
        title,
        description,
        categoryId: categoryId === 'none' ? null : categoryId,
        targetDate: targetDate ? new Date(targetDate) : null,
        priority,
        isCompleted: isCompleted ?? false,
        completedAt: completedAt ? new Date(completedAt) : null,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(goal);
  } catch (error) {
    console.error('Error updating goal:', error);
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.goal.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting goal:', error);
    return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 });
  }
}
