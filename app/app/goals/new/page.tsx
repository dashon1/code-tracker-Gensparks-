
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { AddGoalForm } from './_components/add-goal-form';

export default function NewGoalPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/goals">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Goals
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Set New Goal</h1>
          <p className="text-muted-foreground">
            Create a learning goal to stay motivated and track your progress
          </p>
        </div>
      </div>

      {/* Form */}
      <AddGoalForm />
    </div>
  );
}
