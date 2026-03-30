
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search,
  BookOpen,
  Bookmark,
  StickyNote,
  Plus,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';
import { Course, Note } from '@/lib/types';
import { formatRelativeDate } from '@/lib/utils';

interface NotesData {
  courses: Course[];
  notes: Note[];
}

export function NotesClient() {
  const [data, setData] = useState<NotesData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // For simplicity, we'll get courses and extract notes from them
      const coursesResponse = await fetch('/api/courses');
      const courses = await coursesResponse.json();
      
      // Extract all notes from courses
      const allNotes: Note[] = [];
      courses?.forEach((course: Course) => {
        course?.notes?.forEach((note) => {
          allNotes.push({
            ...note,
            course: course,
          });
        });
      });

      setData({ courses, notes: allNotes });
    } catch (error) {
      console.error('Error fetching notes data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6">
        <div className="h-20 bg-muted animate-pulse rounded-lg" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load notes data</p>
      </div>
    );
  }

  // Filter notes
  const filteredNotes = data?.notes?.filter((note) => {
    const matchesSearch = !searchTerm || 
      note?.title?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
      note?.content?.toLowerCase().includes(searchTerm?.toLowerCase());
    
    const matchesCourse = selectedCourse === 'all' || 
      note?.courseId === selectedCourse;
    
    const matchesBookmark = !showBookmarksOnly || note?.isBookmark;
    
    return matchesSearch && matchesCourse && matchesBookmark;
  }) || [];

  // Separate bookmarks and regular notes
  const bookmarks = filteredNotes?.filter((note) => note?.isBookmark) || [];
  const regularNotes = filteredNotes?.filter((note) => !note?.isBookmark) || [];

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
                placeholder="Search notes and bookmarks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Course Filter */}
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Courses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {data?.courses?.map((course) => (
                  <SelectItem key={course?.id} value={course?.id || 'all'}>
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: course?.category?.color }}
                      />
                      <span className="truncate">{course?.title}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Bookmark Filter */}
            <Button
              variant={showBookmarksOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            >
              <Bookmark className="h-4 w-4 mr-2" />
              Bookmarks Only
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notes Stats */}
      <div className="flex items-center space-x-4">
        <Badge variant="secondary">
          Total: {filteredNotes?.length || 0}
        </Badge>
        <Badge variant="outline">
          Bookmarks: {bookmarks?.length || 0}
        </Badge>
        <Badge variant="outline">
          Notes: {regularNotes?.length || 0}
        </Badge>
      </div>

      {/* Notes Content */}
      {filteredNotes?.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <StickyNote className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No notes found</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              {searchTerm || selectedCourse !== 'all' || showBookmarksOnly
                ? 'Try adjusting your search or filters to find notes.'
                : 'Start taking notes on your courses to capture important insights and concepts.'}
            </p>
            {!searchTerm && selectedCourse === 'all' && !showBookmarksOnly && (
              <Button asChild>
                <Link href="/courses">
                  <BookOpen className="h-4 w-4 mr-2" />
                  View Courses
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* Bookmarks Section */}
          {bookmarks?.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Bookmark className="h-5 w-5 text-yellow-500" />
                <h2 className="text-xl font-semibold">Bookmarks</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {bookmarks.map((note) => (
                  <NoteCard key={note?.id} note={note} />
                ))}
              </div>
            </div>
          )}

          {/* Regular Notes Section */}
          {regularNotes?.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <StickyNote className="h-5 w-5" />
                <h2 className="text-xl font-semibold">Notes</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {regularNotes.map((note) => (
                  <NoteCard key={note?.id} note={note} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function NoteCard({ note }: { note: Note & { course?: Course } }) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            {note?.isBookmark && (
              <Bookmark className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            )}
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: note?.course?.category?.color }}
            />
          </div>
          {note?.timestamp && (
            <Badge variant="outline" className="text-xs">
              {Math.floor(note.timestamp / 60)}:{(note.timestamp % 60).toString().padStart(2, '0')}
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg line-clamp-2">
          {note?.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground line-clamp-3">
            {note?.content}
          </p>
          
          {/* Course Info */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="line-clamp-1">{note?.course?.title}</span>
            <span>{formatRelativeDate(note?.createdAt)}</span>
          </div>
          
          {/* Actions */}
          <div className="flex justify-end pt-2">
            <Button size="sm" variant="ghost" asChild>
              <Link href={`/courses/${note?.courseId}`}>
                <ExternalLink className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
