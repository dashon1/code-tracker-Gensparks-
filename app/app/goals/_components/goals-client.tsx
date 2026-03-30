
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Calendar,
  Target,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { Goal } from '@/lib/types';
import { formatDate, formatRelativeDate } from '@/lib/utils';

export function GoalsClient() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/goals');
      const data = await response.json();
      setGoals(data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const markGoalComplete = async (goalId: string) => {
    try {
      const response = await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isCompleted: true,
          completedAt: new Date().toISOString(),
        }),
      });
      
      if (response.ok) {
        fetchGoals(); // Refresh goals
      }
    } catch (error) {
      console.error('Error marking goal as complete:', error);
    }
  };

  const getGoalStatus = (goal: Goal) => {
    if (goal?.isCompleted) return 'completed';
    if (goal?.targetDate && new Date(goal.targetDate) < new Date()) return 'overdue';
    if (goal?.targetDate && new Date(goal.targetDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)) return 'due-soon';
    return 'active';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'overdue': return 'bg-red-500';
      case 'due-soon': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'overdue': return AlertCircle;
      case 'due-soon': return Clock;
      default: return Target;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  // Separate goals by status
  const activeGoals = goals?.filter((goal) => !goal?.isCompleted) || [];
  const completedGoals = goals?.filter((goal) => goal?.isCompleted) || [];

  return (
    <div className="space-y-8">
      {goals?.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Target className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No goals set yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Start by setting your first learning goal to stay motivated and track your progress.
            </p>
            <Button asChild>
              <Link href="/goals/new">
                <Plus className="h-4 w-4 mr-2" />
                Set Your First Goal
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Active Goals */}
          {activeGoals?.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Active Goals</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {activeGoals.map((goal) => {
                  const status = getGoalStatus(goal);
                  const StatusIcon = getStatusIcon(status);
                  
                  return (
                    <Card key={goal?.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${getStatusColor(status)}`} />
                            <StatusIcon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <Badge variant={getPriorityColor(goal?.priority)}>
                            {goal?.priority?.toUpperCase()}
                          </Badge>
                        </div>
                        <CardTitle className="text-lg line-clamp-2">
                          {goal?.title}
                        </CardTitle>
                        {goal?.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {goal.description}
                          </p>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Category */}
                          {goal?.category && (
                            <div className="flex items-center space-x-2">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: goal.category.color }}
                              />
                              <span className="text-sm text-muted-foreground">
                                {goal.category.name}
                              </span>
                            </div>
                          )}

                          {/* Target Date */}
                          {goal?.targetDate && (
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>Due: {formatDate(goal.targetDate)}</span>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex space-x-2 pt-2">
                            <Button
                              size="sm"
                              className="flex-1"
                              onClick={() => markGoalComplete(goal?.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Complete
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Completed Goals */}
          {completedGoals?.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Completed Goals</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {completedGoals.map((goal) => (
                  <Card key={goal?.id} className="opacity-75 hover:opacity-100 transition-opacity">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        </div>
                        <Badge variant="secondary">COMPLETED</Badge>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">
                        {goal?.title}
                      </CardTitle>
                      {goal?.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {goal.description}
                        </p>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {/* Category */}
                        {goal?.category && (
                          <div className="flex items-center space-x-2">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: goal.category.color }}
                            />
                            <span className="text-sm text-muted-foreground">
                              {goal.category.name}
                            </span>
                          </div>
                        )}

                        {/* Completed Date */}
                        {goal?.completedAt && (
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <CheckCircle className="h-4 w-4" />
                            <span>Completed: {formatDate(goal.completedAt)}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
