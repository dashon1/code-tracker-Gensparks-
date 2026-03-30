
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Tooltip,
  Legend
} from 'recharts';
import { Calendar, Clock, TrendingUp, BookOpen, Target } from 'lucide-react';
import Link from 'next/link';
import { Course, Category } from '@/lib/types';
import { formatDate, formatRelativeDate } from '@/lib/utils';

interface ProgressData {
  courses: Course[];
  categories: Category[];
}

export function ProgressClient() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [coursesRes, categoriesRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/categories')
      ]);
      
      const courses = await coursesRes.json();
      const categories = await categoriesRes.json();
      
      setData({ courses, categories });
    } catch (error) {
      console.error('Error fetching progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load progress data</p>
      </div>
    );
  }

  // Filter courses based on selected category
  const filteredCourses = selectedCategory === 'all' 
    ? data.courses 
    : data.courses?.filter((course) => course?.categoryId === selectedCategory) || [];

  // Calculate statistics
  const totalCourses = filteredCourses?.length || 0;
  const completedCourses = filteredCourses?.filter((course) => course?.isCompleted)?.length || 0;
  const totalHours = filteredCourses?.reduce((sum, course) => sum + (course?.duration || 0), 0) || 0;
  const averageProgress = totalCourses > 0 
    ? filteredCourses.reduce((sum, course) => {
        const latestProgress = course?.progress?.[0];
        return sum + (latestProgress?.percentage || 0);
      }, 0) / totalCourses 
    : 0;

  // Prepare chart data
  const categoryData = data?.categories?.map((category) => {
    const categoryCourses = data.courses?.filter((course) => course?.categoryId === category?.id) || [];
    const completedCount = categoryCourses.filter((course) => course?.isCompleted).length;
    const avgProgress = categoryCourses.length > 0
      ? categoryCourses.reduce((sum, course) => {
          const latestProgress = course?.progress?.[0];
          return sum + (latestProgress?.percentage || 0);
        }, 0) / categoryCourses.length
      : 0;

    return {
      name: category?.name,
      total: categoryCourses.length,
      completed: completedCount,
      progress: Math.round(avgProgress),
      color: category?.color,
    };
  }) || [];

  // Progress over time data (mock data for demonstration)
  const progressOverTime = [
    { month: 'Jan', progress: 15 },
    { month: 'Feb', progress: 25 },
    { month: 'Mar', progress: 35 },
    { month: 'Apr', progress: 45 },
    { month: 'May', progress: 60 },
    { month: 'Jun', progress: Math.round(averageProgress) },
  ];

  return (
    <div className="space-y-8">
      {/* Filter */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium">Filter by Category:</label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {data?.categories?.map((category) => (
                  <SelectItem key={category?.id} value={category?.id || 'all'}>
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category?.color }}
                      />
                      <span>{category?.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">
              {completedCourses} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalCourses > 0 ? Math.round((completedCourses / totalCourses) * 100) : 0}%
            </div>
            <Progress 
              value={totalCourses > 0 ? (completedCourses / totalCourses) * 100 : 0} 
              className="h-2 mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(totalHours)}h</div>
            <p className="text-xs text-muted-foreground">
              Total course duration
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(averageProgress)}%</div>
            <Progress value={averageProgress} className="h-2 mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Progress by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ fontSize: 11 }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: 11 }}
                  verticalAlign="top"
                />
                <Bar 
                  dataKey="progress" 
                  fill="#60B5FF" 
                  radius={[4, 4, 0, 0]}
                  name="Avg Progress (%)"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Completion Status Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Completion Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Completed', value: completedCourses, color: '#22c55e' },
                    { name: 'In Progress', value: totalCourses - completedCourses, color: '#f97316' }
                  ]}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                >
                  {[
                    { name: 'Completed', value: completedCourses, color: '#22c55e' },
                    { name: 'In Progress', value: totalCourses - completedCourses, color: '#f97316' }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ fontSize: 11 }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: 11 }}
                  verticalAlign="top"
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Progress */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Course Progress</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/courses">View All Courses</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCourses?.slice(0, 5).map((course) => {
              const latestProgress = course?.progress?.[0];
              const progressPercentage = latestProgress?.percentage || 0;
              
              return (
                <div key={course?.id} className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
                  <div className="flex items-center space-x-3 flex-1">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: course?.category?.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium line-clamp-1">{course?.title}</h4>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span>{course?.category?.name}</span>
                        <span>•</span>
                        <span>{course?.platform}</span>
                        {latestProgress?.lastSession && (
                          <>
                            <span>•</span>
                            <span>{formatRelativeDate(latestProgress.lastSession)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-24">
                      <Progress value={progressPercentage} className="h-2" />
                    </div>
                    <div className="text-sm font-semibold w-12 text-right">
                      {Math.round(progressPercentage)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
