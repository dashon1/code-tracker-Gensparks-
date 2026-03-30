
'use client';

import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  Clock, 
  BookOpen, 
  ExternalLink, 
  Play, 
  CheckCircle,
  MoreHorizontal 
} from 'lucide-react';
import { Course } from '@/lib/types';
import { formatDuration, formatRelativeDate, getPlatformColor, getPlatformIcon } from '@/lib/utils';

interface CourseCardProps {
  course: Course;
  onUpdateProgress?: (courseId: string) => void;
}

export function CourseCard({ course, onUpdateProgress }: CourseCardProps) {
  const latestProgress = course?.progress?.[0];
  const progressPercentage = latestProgress?.percentage || 0;
  const isCompleted = course?.isCompleted || progressPercentage >= 100;
  
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 animate-fade-in">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div 
              className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
              style={{ backgroundColor: course?.category?.color }}
            />
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                {course?.title}
              </CardTitle>
              {course?.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {course.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span 
              className="text-lg"
              title={course?.platform}
              style={{ color: getPlatformColor(course?.platform) }}
            >
              {getPlatformIcon(course?.platform)}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {/* Course Info */}
        <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
          {course?.instructor && (
            <div className="flex items-center space-x-1">
              <BookOpen className="h-4 w-4" />
              <span className="truncate">{course.instructor}</span>
            </div>
          )}
          {course?.duration && (
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{formatDuration(course.duration)}</span>
            </div>
          )}
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              Progress
            </span>
            <div className="flex items-center space-x-2">
              {isCompleted && <CheckCircle className="h-4 w-4 text-green-500" />}
              <span className="text-sm font-semibold">
                {Math.round(progressPercentage)}%
              </span>
            </div>
          </div>
          <Progress 
            value={progressPercentage} 
            className={isCompleted ? 'bg-green-100' : ''}
          />
          {latestProgress?.lastSession && (
            <p className="text-xs text-muted-foreground">
              Last studied: {formatRelativeDate(latestProgress.lastSession)}
            </p>
          )}
        </div>

        {/* Tags */}
        <div className="flex items-center space-x-2 mt-3">
          <Badge variant="secondary" className="text-xs">
            {course?.category?.name}
          </Badge>
          {course?.difficulty && (
            <Badge variant="outline" className="text-xs">
              {course.difficulty}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <div className="flex items-center space-x-2 w-full">
          <Button
            size="sm"
            className="flex-1"
            onClick={() => onUpdateProgress?.(course?.id)}
          >
            <Play className="h-4 w-4 mr-2" />
            {isCompleted ? 'Review' : 'Continue'}
          </Button>
          
          {course?.platformUrl && (
            <Button 
              size="sm" 
              variant="outline"
              asChild
            >
              <a 
                href={course.platformUrl} 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}

          <Button 
            size="sm" 
            variant="ghost"
            asChild
          >
            <Link href={`/courses/${course?.id}`}>
              <MoreHorizontal className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
