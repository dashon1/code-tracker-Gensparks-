
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { AddCourseForm } from './_components/add-course-form';

export default function NewCoursePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/courses">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Courses
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Course</h1>
          <p className="text-muted-foreground">
            Add a course from Udemy, FreeCodeCamp, YouTube, or other platforms
          </p>
        </div>
      </div>

      {/* Form */}
      <AddCourseForm />
    </div>
  );
}
