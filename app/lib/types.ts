
export interface Course {
  id: string;
  title: string;
  description?: string;
  platform: Platform;
  platformUrl?: string;
  instructor?: string;
  duration?: number;
  categoryId: string;
  category: Category;
  difficulty?: string;
  imageUrl?: string;
  progress: Progress[];
  notes: Note[];
  isCompleted: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  courses?: Course[];
  goals?: Goal[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Progress {
  id: string;
  courseId: string;
  course?: Course;
  percentage: number;
  timeSpent?: number;
  lastSession: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Note {
  id: string;
  courseId: string;
  course?: Course;
  title: string;
  content: string;
  timestamp?: number;
  isBookmark: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  categoryId?: string;
  category?: Category;
  targetDate?: Date;
  isCompleted: boolean;
  completedAt?: Date;
  priority: string;
  createdAt: Date;
  updatedAt: Date;
}

export type Platform = 'UDEMY' | 'FREECODECAMP' | 'YOUTUBE' | 'OTHER';

export interface DashboardStats {
  totalCourses: number;
  completedCourses: number;
  totalHours: number;
  averageProgress: number;
  activeGoals: number;
  recentActivity: Course[];
}
