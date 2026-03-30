
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { NotesClient } from './_components/notes-client';

export default function NotesPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Learning Notes</h1>
          <p className="text-muted-foreground">
            Keep track of important concepts, bookmarks, and personal insights
          </p>
        </div>
        <Button asChild>
          <Link href="/notes/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Note
          </Link>
        </Button>
      </div>

      {/* Notes Content */}
      <NotesClient />
    </div>
  );
}
