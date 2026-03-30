
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { GoalsClient } from './_components/goals-client';

export default function GoalsPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Learning Goals</h1>
          <p className="text-muted-foreground">
            Set and track your learning objectives and milestones
          </p>
        </div>
        <Button asChild>
          <Link href="/goals/new">
            <Plus className="h-4 w-4 mr-2" />
            New Goal
          </Link>
        </Button>
      </div>

      {/* Goals Content */}
      <GoalsClient />
    </div>
  );
}
