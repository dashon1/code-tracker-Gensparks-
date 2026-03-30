
import { ProgressClient } from './_components/progress-client';

export default function ProgressPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Learning Progress</h1>
        <p className="text-muted-foreground">
          Visualize your learning journey and track progress across all courses
        </p>
      </div>

      {/* Progress Content */}
      <ProgressClient />
    </div>
  );
}
