
'use client';

import { useEffect, useState } from 'react';
import { CourseCard } from '@/components/course-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { 
  BookOpen, 
  Filter,
  Search,
  Plus
} from 'lucide-react';
import Link from 'next/link';
import { Course, Category } from '@/lib/types';
import { ProgressDialog } from './progress-dialog';

export function CoursesClient() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [progressDialogOpen, setProgressDialogOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [selectedCategory, selectedPlatform]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('categoryId', selectedCategory);
      if (selectedPlatform !== 'all') params.append('platform', selectedPlatform);

      const response = await fetch(`/api/courses?${params}`);
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProgress = (courseId: string) => {
    setSelectedCourseId(courseId);
    setProgressDialogOpen(true);
  };

  const handleProgressUpdate = () => {
    fetchCourses(); // Refresh courses after progress update
    setProgressDialogOpen(false);
    setSelectedCourseId(null);
  };

  // Filter courses based on search term
  const filteredCourses = courses?.filter((course) =>
    course?.title?.toLowerCase().includes(searchTerm?.toLowerCase() || '') ||
    course?.instructor?.toLowerCase().includes(searchTerm?.toLowerCase() || '') ||
    course?.description?.toLowerCase().includes(searchTerm?.toLowerCase() || '')
  ) || [];

  // Group courses by completion status
  const completedCourses = filteredCourses?.filter((course) => course?.isCompleted) || [];
  const inProgressCourses = filteredCourses?.filter((course) => !course?.isCompleted) || [];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses, instructors, or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map((category) => (
                  <SelectItem key={category?.id} value={category?.id || 'all'}>
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category?.color }}
                      />
                      <span>{category?.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Platform Filter */}
            <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Platforms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="UDEMY">🎓 Udemy</SelectItem>
                <SelectItem value="FREECODECAMP">🔥 FreeCodeCamp</SelectItem>
                <SelectItem value="YOUTUBE">📺 YouTube</SelectItem>
                <SelectItem value="OTHER">📚 Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Course Stats */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Badge variant="secondary">
            Total: {filteredCourses?.length || 0}
          </Badge>
          <Badge variant="outline">
            In Progress: {inProgressCourses?.length || 0}
          </Badge>
          <Badge variant="default">
            Completed: {completedCourses?.length || 0}
          </Badge>
        </div>
      </div>

      {/* Courses Content */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : filteredCourses?.length > 0 ? (
        <div className="space-y-8">
          {/* In Progress Courses */}
          {inProgressCourses?.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">In Progress</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {inProgressCourses.map((course) => (
                  <CourseCard
                    key={course?.id}
                    course={course}
                    onUpdateProgress={handleUpdateProgress}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Completed Courses */}
          {completedCourses?.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Completed</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {completedCourses.map((course) => (
                  <CourseCard
                    key={course?.id}
                    course={course}
                    onUpdateProgress={handleUpdateProgress}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No courses found</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              {searchTerm || selectedCategory !== 'all' || selectedPlatform !== 'all'
                ? 'Try adjusting your search or filters to find courses.'
                : 'Get started by adding your first course to track your learning progress.'}
            </p>
            <Button asChild>
              <Link href="/courses/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Course
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Progress Dialog */}
      {selectedCourseId && (
        <ProgressDialog
          courseId={selectedCourseId}
          open={progressDialogOpen}
          onOpenChange={setProgressDialogOpen}
          onSuccess={handleProgressUpdate}
        />
      )}
    </div>
  );
}
