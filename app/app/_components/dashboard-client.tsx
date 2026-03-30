
'use client';

import { useEffect, useState } from 'react';
import { StatsCard } from '@/components/stats-card';
import { CourseCard } from '@/components/course-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AIDashboardPreview } from '@/components/ai-dashboard-preview';
import { 
  BookOpen, 
  Clock, 
  Target, 
  TrendingUp, 
  Plus,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { Course } from '@/lib/types';

interface DashboardStats {
  totalCourses: number;
  completedCourses: number;
  totalHours: number;
  averageProgress: number;
  activeGoals: number;
  recentActivity: Course[];
  categoryStats: Array<{
    category: string;
    color: string;
    totalCourses: number;
    completedCourses: number;
    averageProgress: number;
  }>;
}

export function DashboardClient() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load dashboard data</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Courses"
          value={stats?.totalCourses || 0}
          icon={BookOpen}
          change={`${stats?.completedCourses || 0} completed`}
          changeType="positive"
        />
        <StatsCard
          title="Learning Hours"
          value={`${stats?.totalHours || 0}h`}
          icon={Clock}
          change="Total duration"
          changeType="neutral"
        />
        <StatsCard
          title="Average Progress"
          value={`${Math.round(stats?.averageProgress || 0)}%`}
          icon={TrendingUp}
          change={stats?.averageProgress > 50 ? 'Great progress!' : 'Keep going!'}
          changeType={stats?.averageProgress > 50 ? 'positive' : 'neutral'}
        />
        <StatsCard
          title="Active Goals"
          value={stats?.activeGoals || 0}
          icon={Target}
          change="In progress"
          changeType="neutral"
        />
      </div>

      {/* AI Features Preview */}
      <AIDashboardPreview />

      {/* Category Progress */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Progress by Category</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/courses">
              View All
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {stats?.categoryStats?.map((category) => (
              <div key={category?.category} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: category?.color }}
                    />
                    <span className="font-medium">{category?.category}</span>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <div>{category?.completedCourses}/{category?.totalCourses} courses</div>
                  </div>
                </div>
                <Progress 
                  value={category?.averageProgress || 0} 
                  className="h-2"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{Math.round(category?.averageProgress || 0)}% average progress</span>
                  <span>{category?.totalCourses} courses total</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/progress">
                  View All
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.recentActivity?.length > 0 ? (
                  stats.recentActivity.slice(0, 5).map((course) => {
                    const latestProgress = course?.progress?.[0];
                    return (
                      <div
                        key={course?.id}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: course?.category?.color }}
                          />
                          <div>
                            <p className="font-medium line-clamp-1">{course?.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {course?.category?.name} • {Math.round(latestProgress?.percentage || 0)}% complete
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/courses/${course?.id}`}>
                            Continue
                          </Link>
                        </Button>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No recent activity</p>
                    <Button className="mt-4" asChild>
                      <Link href="/courses/new">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Course
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" asChild>
                <Link href="/courses/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Course
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/goals/new">
                  <Target className="h-4 w-4 mr-2" />
                  Set Goal
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/progress">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Track Progress
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/notes">
                  <BookOpen className="h-4 w-4 mr-2" />
                  View Notes
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
