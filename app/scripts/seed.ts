
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const hashedPassword = await bcrypt.hash('johndoe123', 12);
  
  const user = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      password: hashedPassword,
      name: 'John Doe',
    }
  });

  // Create categories
  const categories = [
    { name: 'JavaScript', color: '#f1c40f' },
    { name: 'Python', color: '#3776ab' },
    { name: 'Java', color: '#ed8b00' },
    { name: 'General Coding', color: '#6c757d' }
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }

  // Create sample courses
  const jsCategory = await prisma.category.findUnique({ where: { name: 'JavaScript' } });
  const pythonCategory = await prisma.category.findUnique({ where: { name: 'Python' } });

  if (jsCategory) {
    await prisma.course.upsert({
      where: { id: 'sample-js-course-1' },
      update: {},
      create: {
        id: 'sample-js-course-1',
        title: 'JavaScript Fundamentals',
        description: 'Learn the basics of JavaScript programming',
        platform: 'UDEMY',
        categoryId: jsCategory.id,
        difficulty: 'Beginner',
        duration: 40,
        instructor: 'John Smith',
      }
    });
  }

  if (pythonCategory) {
    await prisma.course.upsert({
      where: { id: 'sample-python-course-1' },
      update: {},
      create: {
        id: 'sample-python-course-1',
        title: 'Python for Beginners',
        description: 'Start your journey with Python programming',
        platform: 'FREECODECAMP',
        categoryId: pythonCategory.id,
        difficulty: 'Beginner',
        duration: 30,
        instructor: 'Jane Doe',
      }
    });
  }

  // Create sample goals
  await prisma.goal.upsert({
    where: { id: 'sample-goal-1' },
    update: {},
    create: {
      id: 'sample-goal-1',
      title: 'Complete JavaScript fundamentals',
      description: 'Finish the JavaScript basics course by end of month',
      priority: 'high',
      targetDate: new Date('2025-09-01'),
      categoryId: jsCategory?.id,
    }
  });

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
