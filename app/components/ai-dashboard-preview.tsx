
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bot, 
  Sparkles, 
  BarChart3, 
  ArrowRight, 
  TrendingUp,
  Target,
  Lightbulb
} from 'lucide-react';
import Link from 'next/link';

export function AIDashboardPreview() {
  return (
    <Card className="border-dashed border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-purple-600" />
          AI-Powered Learning Assistant
          <Badge variant="secondary" className="ml-2">New!</Badge>
        </CardTitle>
        <p className="text-muted-foreground">
          Supercharge your learning with AI insights and personalized recommendations
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 rounded-lg bg-white/50">
            <Sparkles className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <h3 className="font-medium text-sm">Smart Recommendations</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Get AI-powered course suggestions based on your progress
            </p>
          </div>
          <div className="text-center p-4 rounded-lg bg-white/50">
            <BarChart3 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <h3 className="font-medium text-sm">Progress Insights</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Deep analysis of your learning patterns and achievements
            </p>
          </div>
          <div className="text-center p-4 rounded-lg bg-white/50">
            <Bot className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <h3 className="font-medium text-sm">AI Chat Assistant</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Personal AI tutor for coding questions and advice
            </p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <h4 className="font-medium text-sm">What your AI assistant can do:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span>Analyze your learning velocity and progress</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-3 w-3 text-blue-600" />
              <span>Suggest optimal learning paths for your goals</span>
            </div>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-3 w-3 text-yellow-600" />
              <span>Provide study strategies and tips</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-purple-600" />
              <span>Generate personalized weekly goals</span>
            </div>
          </div>
        </div>

        <Link href="/ai-features">
          <Button className="w-full">
            <Bot className="h-4 w-4 mr-2" />
            Explore AI Features
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
