
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Loader2, 
  BarChart3, 
  Target, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Lightbulb,
  Award,
  Calendar
} from 'lucide-react';

interface Insight {
  type: 'strength' | 'improvement' | 'trend' | 'recommendation';
  title: string;
  description: string;
  actionable: boolean;
  priority: string;
}

interface LearningPattern {
  type: string;
  description: string;
  effectiveness: string;
}

interface Achievement {
  title: string;
  description: string;
  category: string;
}

interface WeeklyGoal {
  title: string;
  description: string;
  metrics: string;
}

interface InsightsData {
  insights: Insight[];
  learningPattern: LearningPattern;
  achievements: Achievement[];
  nextSteps: string[];
  weeklyGoal: WeeklyGoal;
}

interface ProgressInsightsProps {
  // Single-user app for now
}

export function ProgressInsights({ }: ProgressInsightsProps) {
  const [data, setData] = useState<InsightsData | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const generateInsights = async () => {
    setLoading(true);
    setProgress(0);
    setData(null);
    setAnalytics(null);

    try {
      const response = await fetch('/api/progress-insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let partialRead = '';

      while (true) {
        const { done, value } = await reader?.read() || {};
        if (done) break;

        partialRead += decoder.decode(value, { stream: true });
        let lines = partialRead.split('\n');
        partialRead = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') return;
            
            try {
              const parsed = JSON.parse(data);
              if (parsed.status === 'processing') {
                setProgress(prev => Math.min(prev + 15, 90));
              } else if (parsed.status === 'completed') {
                setData(parsed.result);
                setAnalytics(parsed.analytics);
                setProgress(100);
                return;
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (error) {
      console.error('Error generating insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'strength': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'improvement': return <AlertCircle className="h-4 w-4 text-orange-600" />;
      case 'trend': return <TrendingUp className="h-4 w-4 text-blue-600" />;
      case 'recommendation': return <Lightbulb className="h-4 w-4 text-purple-600" />;
      default: return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getEffectivenessColor = (effectiveness: string) => {
    switch (effectiveness.toLowerCase()) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-orange-600';
      case 'low': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            AI Progress Analysis & Insights
          </CardTitle>
          <p className="text-muted-foreground">
            Get deep AI-powered analysis of your learning patterns and personalized recommendations
          </p>
        </CardHeader>
        <CardContent>
          {!data && !loading && (
            <Button onClick={generateInsights} className="w-full">
              <BarChart3 className="h-4 w-4 mr-2" />
              Generate Progress Insights
            </Button>
          )}

          {loading && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Analyzing your learning data...</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          {data && analytics && (
            <div className="space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold">{analytics.totalCourses}</div>
                  <div className="text-sm text-muted-foreground">Total Courses</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold">{analytics.completedCourses}</div>
                  <div className="text-sm text-muted-foreground">Completed</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold">{analytics.totalHoursStudied}h</div>
                  <div className="text-sm text-muted-foreground">Time Studied</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-2xl font-bold">{analytics.learningStreak}</div>
                  <div className="text-sm text-muted-foreground">Day Streak</div>
                </div>
              </div>

              {/* Learning Pattern */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Learning Pattern Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{data.learningPattern.type}</span>
                      <Badge className={getEffectivenessColor(data.learningPattern.effectiveness)}>
                        {data.learningPattern.effectiveness} Effectiveness
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {data.learningPattern.description}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Achievements */}
              {data.achievements && data.achievements.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Award className="h-5 w-5 text-yellow-600" />
                      Recent Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3">
                      {data.achievements.map((achievement, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                          <Award className="h-5 w-5 text-yellow-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium">{achievement.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {achievement.description}
                            </p>
                            <Badge variant="outline" className="mt-1">
                              {achievement.category}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Key Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Key Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.insights.map((insight, index) => (
                      <div key={index} className="border-l-4 border-l-blue-500 p-4 bg-muted rounded-lg">
                        <div className="flex items-start gap-3">
                          {getInsightIcon(insight.type)}
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium">{insight.title}</h4>
                              <Badge variant={getPriorityColor(insight.priority)}>
                                {insight.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {insight.description}
                            </p>
                            {insight.actionable && (
                              <Badge variant="outline" className="mt-2">
                                Actionable
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Weekly Goal */}
              {data.weeklyGoal && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-green-600" />
                      This Week's Focus
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <h4 className="font-medium">{data.weeklyGoal.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {data.weeklyGoal.description}
                      </p>
                      <div className="p-2 bg-muted rounded">
                        <span className="text-sm font-medium">Success Metrics: </span>
                        <span className="text-sm">{data.weeklyGoal.metrics}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Next Steps */}
              {data.nextSteps && data.nextSteps.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Target className="h-5 w-5 text-purple-600" />
                      Recommended Next Steps
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {data.nextSteps.map((step, index) => (
                        <div key={index} className="flex items-center gap-2 p-2">
                          <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                            {index + 1}
                          </div>
                          <span className="text-sm">{step}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button onClick={generateInsights} variant="outline" className="w-full">
                <BarChart3 className="h-4 w-4 mr-2" />
                Refresh Analysis
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
