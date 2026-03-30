
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, Sparkles, BookOpen, Target, TrendingUp, Clock, Star } from 'lucide-react';

interface Recommendation {
  title: string;
  platform: string;
  category: string;
  reason: string;
  difficulty: string;
  estimatedHours: number;
  priority: string;
}

interface LearningPath {
  title: string;
  description: string;
  steps: string[];
}

interface RecommendationData {
  recommendations: Recommendation[];
  learningPath: LearningPath;
  insights: string[];
}

interface SmartRecommendationsProps {
  // Single-user app for now
}

export function SmartRecommendations({ }: SmartRecommendationsProps) {
  const [data, setData] = useState<RecommendationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const generateRecommendations = async () => {
    setLoading(true);
    setProgress(0);
    setData(null);

    try {
      const response = await fetch('/api/smart-recommendations', {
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
                setProgress(prev => Math.min(prev + 10, 90));
              } else if (parsed.status === 'completed') {
                setData(parsed.result);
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
      console.error('Error generating recommendations:', error);
    } finally {
      setLoading(false);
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

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return '🟢';
      case 'intermediate': return '🟡';
      case 'advanced': return '🔴';
      default: return '⚪';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'udemy': return '🎓';
      case 'freecodecamp': return '🏕️';
      case 'youtube': return '📺';
      default: return '📚';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            AI-Powered Course Recommendations
          </CardTitle>
          <p className="text-muted-foreground">
            Get personalized learning suggestions based on your progress and goals
          </p>
        </CardHeader>
        <CardContent>
          {!data && !loading && (
            <Button onClick={generateRecommendations} className="w-full">
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Smart Recommendations
            </Button>
          )}

          {loading && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Analyzing your learning patterns...</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          {data && (
            <div className="space-y-6">
              {/* Insights */}
              {data.insights && data.insights.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Learning Insights
                  </h3>
                  <div className="grid gap-2">
                    {data.insights.map((insight, index) => (
                      <div key={index} className="p-3 bg-muted rounded-lg">
                        <p className="text-sm">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Recommended Courses
                </h3>
                <div className="grid gap-4">
                  {data.recommendations.map((rec, index) => (
                    <Card key={index} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <h4 className="font-medium">{rec.title}</h4>
                            <Badge variant={getPriorityColor(rec.priority)}>
                              {rec.priority}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              {getPlatformIcon(rec.platform)}
                              {rec.platform}
                            </span>
                            <span className="flex items-center gap-1">
                              {getDifficultyIcon(rec.difficulty)}
                              {rec.difficulty}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {rec.estimatedHours}h
                            </span>
                          </div>

                          <Badge variant="outline">{rec.category}</Badge>
                          
                          <p className="text-sm text-muted-foreground">
                            {rec.reason}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Learning Path */}
              {data.learningPath && (
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Suggested Learning Path
                  </h3>
                  <Card>
                    <CardContent className="p-4">
                      <h4 className="font-medium mb-2">{data.learningPath.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        {data.learningPath.description}
                      </p>
                      <div className="space-y-2">
                        {data.learningPath.steps.map((step, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                              {index + 1}
                            </div>
                            <span className="text-sm">{step}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              <Button onClick={generateRecommendations} variant="outline" className="w-full">
                <Sparkles className="h-4 w-4 mr-2" />
                Refresh Recommendations
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
