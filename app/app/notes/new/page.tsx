
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StickyNote } from 'lucide-react';

export default function NewNotePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/notes">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Notes
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Note</h1>
          <p className="text-muted-foreground">
            Create notes directly from course pages for better organization
          </p>
        </div>
      </div>

      {/* Content */}
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <StickyNote className="h-5 w-5" />
            <span>Create Note</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <StickyNote className="h-16 w-16 text-muted-foreground mb-4 mx-auto" />
            <h3 className="text-lg font-semibold mb-2">Notes are course-specific</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              To add a note, go to a specific course page where you can add notes and bookmarks related to that course content.
            </p>
            <Button asChild>
              <Link href="/courses">
                Browse Courses
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
