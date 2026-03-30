
import { DashboardClient } from './_components/dashboard-client';

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back to CodeTracker</h1>
        <p className="text-muted-foreground">
          Track your coding education progress across Udemy, FreeCodeCamp, and YouTube
        </p>
      </div>

      {/* Dashboard Content */}
      <DashboardClient />
    </div>
  );
}
