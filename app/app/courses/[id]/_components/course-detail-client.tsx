
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  Clock, 
  ExternalLink, 
  User, 
  Calendar,
  TrendingUp,
  StickyNote,
  Bookmark,
  Plus
} from 'lucide-react';
import Link from 'next/link';
import { Course } from '@/lib/types';
import { formatDuration, formatDate, formatRelativeDate, getPlatformColor, getPlatformIcon } from '@/lib/utils';
import { ProgressDialog } from '../../_components/progress-dialog';

interface CourseDetailClientProps {
  courseId: string;
}

export function CourseDetailClient({ courseId }: CourseDetailClientProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [progressDialogOpen, setProgressDialogOpen] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}`);
      if (response.ok) {
        const data = await response.json();
        setCourse(data);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProgressUpdate = () => {
    fetchCourse(); // Refresh course data
    setProgressDialogOpen(false);
  };

  if (loading) {
    return (
      <div className="grid gap-6">
        <div className="h-48 bg-muted animate-pulse rounded-lg" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-64 bg-muted animate-pulse rounded-lg" />
          <div className="h-64 bg-muted animate-pulse rounded-lg" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Course not found</h3>
          <p className="text-muted-foreground text-center mb-6">
            The course you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link href="/courses">Back to Courses</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const latestProgress = course?.progress?.[0];
  const progressPercentage = latestProgress?.percentage || 0;
  const isCompleted = course?.isCompleted || progressPercentage >= 100;

  return (
    <div className="space-y-8">
      {/* Course Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div 
                className="w-4 h-4 rounded-full mt-1"
                style={{ backgroundColor: course?.category?.color }}
              />
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">{course?.title}</CardTitle>
                {course?.description && (
                  <p className="text-muted-foreground mb-4">{course.description}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="flex items-center space-x-1">
                    <span 
                      className="text-lg"
                      style={{ color: getPlatformColor(course?.platform) }}
                    >
                      {getPlatformIcon(course?.platform)}
                    </span>
                    <span>{course?.platform}</span>
                  </Badge>
                  <Badge variant="outline">{course?.category?.name}</Badge>
                  {course?.difficulty && (
                    <Badge variant="outline">{course.difficulty}</Badge>
                  )}
                  {isCompleted && (
                    <Badge className="bg-green-500 hover:bg-green-600">
                      Completed
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              {course?.platformUrl && (
                <Button size="sm" variant="outline" asChild>
                  <a 
                    href={course.platformUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Course
                  </a>
                </Button>
              )}
              <Button 
                size="sm" 
                onClick={() => setProgressDialogOpen(true)}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Update Progress
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            {/* Course Info */}
            <div className="space-y-4">
              <h4 className="font-semibold">Course Details</h4>
              <div className="space-y-2 text-sm">
                {course?.instructor && (
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{course.instructor}</span>
                  </div>
                )}
                {course?.duration && (
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{formatDuration(course.duration)}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Added {formatDate(course?.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-4">
              <h4 className="font-semibold">Progress</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Completion</span>
                  <span className="text-sm font-semibold">
                    {Math.round(progressPercentage)}%
                  </span>
                </div>
                <Progress value={progressPercentage} />
                {latestProgress?.timeSpent && (
                  <p className="text-xs text-muted-foreground">
                    {latestProgress.timeSpent} hours logged
                  </p>
                )}
                {latestProgress?.lastSession && (
                  <p className="text-xs text-muted-foreground">
                    Last studied: {formatRelativeDate(latestProgress.lastSession)}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="space-y-4">
              <h4 className="font-semibold">Statistics</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Progress entries:</span>
                  <span>{course?.progress?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Notes:</span>
                  <span>{course?.notes?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bookmarks:</span>
                  <span>{course?.notes?.filter((n) => n?.isBookmark)?.length || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress History and Notes */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Progress History */}
        <Card>
          <CardHeader>
            <CardTitle>Progress History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {course?.progress?.length > 0 ? (
                course.progress.map((progress) => (
                  <div key={progress?.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{Math.round(progress?.percentage || 0)}%</span>
                      <span className="text-sm text-muted-foreground">
                        {formatRelativeDate(progress?.lastSession)}
                      </span>
                    </div>
                    <Progress value={progress?.percentage || 0} className="mb-2" />
                    {progress?.timeSpent && (
                      <p className="text-sm text-muted-foreground">
                        Session: {progress.timeSpent} hours
                      </p>
                    )}
                    {progress?.notes && (
                      <p className="text-sm mt-2">{progress.notes}</p>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-muted-foreground">No progress recorded yet</p>
                  <Button 
                    size="sm" 
                    className="mt-2"
                    onClick={() => setProgressDialogOpen(true)}
                  >
                    Add Progress
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Notes and Bookmarks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Notes & Bookmarks</CardTitle>
            <Button size="sm" variant="outline" asChild>
              <Link href="/notes">
                <Plus className="h-4 w-4 mr-2" />
                Add Note
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {course?.notes?.length > 0 ? (
                course.notes.slice(0, 5).map((note) => (
                  <div key={note?.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {note?.isBookmark && (
                          <Bookmark className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        )}
                        <span className="font-medium line-clamp-1">{note?.title}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeDate(note?.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {note?.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <StickyNote className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-muted-foreground">No notes yet</p>
                  <Button 
                    size="sm" 
                    className="mt-2"
                    asChild
                  >
                    <Link href="/notes">Add Note</Link>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Dialog */}
      <ProgressDialog
        courseId={courseId}
        open={progressDialogOpen}
        onOpenChange={setProgressDialogOpen}
        onSuccess={handleProgressUpdate}
      />
    </div>
  );
}
