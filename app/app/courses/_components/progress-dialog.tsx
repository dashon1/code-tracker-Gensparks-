
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Clock, BookOpen } from 'lucide-react';
import { Course } from '@/lib/types';

interface ProgressDialogProps {
  courseId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function ProgressDialog({ 
  courseId, 
  open, 
  onOpenChange, 
  onSuccess 
}: ProgressDialogProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [percentage, setPercentage] = useState('0');
  const [timeSpent, setTimeSpent] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && courseId) {
      fetchCourse();
    }
  }, [open, courseId]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}`);
      const data = await response.json();
      setCourse(data);
      
      // Set current progress if available
      const latestProgress = data?.progress?.[0];
      if (latestProgress) {
        setPercentage(latestProgress.percentage.toString());
        setTimeSpent(latestProgress.timeSpent?.toString() || '');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId,
          percentage: parseFloat(percentage),
          timeSpent: timeSpent ? parseFloat(timeSpent) : null,
          notes,
        }),
      });

      if (response.ok) {
        onSuccess();
        resetForm();
      }
    } catch (error) {
      console.error('Error updating progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPercentage('0');
    setTimeSpent('');
    setNotes('');
  };

  const handleClose = () => {
    onOpenChange(false);
    resetForm();
  };

  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Update Progress</DialogTitle>
          <DialogDescription>
            Track your learning progress for this course
          </DialogDescription>
        </DialogHeader>

        {/* Course Info */}
        <div className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg">
          <div 
            className="w-3 h-3 rounded-full mt-1"
            style={{ backgroundColor: course?.category?.color }}
          />
          <div className="flex-1">
            <h4 className="font-medium line-clamp-1">{course?.title}</h4>
            <p className="text-sm text-muted-foreground">
              {course?.category?.name} • {course?.platform}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Progress Percentage */}
          <div className="space-y-2">
            <Label htmlFor="percentage">Progress Percentage</Label>
            <div className="space-y-2">
              <Input
                id="percentage"
                type="number"
                min="0"
                max="100"
                step="1"
                value={percentage}
                onChange={(e) => setPercentage(e.target.value)}
                placeholder="Enter completion percentage"
                required
              />
              <Progress value={parseFloat(percentage) || 0} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {Math.round(parseFloat(percentage) || 0)}% complete
              </p>
            </div>
          </div>

          {/* Time Spent */}
          <div className="space-y-2">
            <Label htmlFor="timeSpent">Time Spent (hours)</Label>
            <div className="relative">
              <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="timeSpent"
                type="number"
                min="0"
                step="0.5"
                value={timeSpent}
                onChange={(e) => setTimeSpent(e.target.value)}
                placeholder="Hours spent in this session"
                className="pl-10"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Session Notes (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What did you learn? Any key takeaways or challenges?"
              className="min-h-[100px]"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Progress'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
