
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Loader2, 
  Sparkles, 
  FileText, 
  Lightbulb,
  Target,
  Tag
} from 'lucide-react';

interface NoteSummary {
  summary: string;
  keyPoints: string[];
  concepts: string[];
  actionItems: string[];
  tags: string[];
}

interface NoteSummarizerProps {
  noteId?: string;
  initialContent?: string;
}

export function NoteSummarizer({ noteId, initialContent = '' }: NoteSummarizerProps) {
  const [content, setContent] = useState(initialContent);
  const [summary, setSummary] = useState<NoteSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const summarizeNotes = async () => {
    if (!content.trim()) return;

    setLoading(true);
    setProgress(0);
    setSummary(null);

    try {
      const response = await fetch('/api/ai-summarize-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          noteId,
          content: content.trim(),
        }),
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
                setProgress(prev => Math.min(prev + 20, 90));
              } else if (parsed.status === 'completed') {
                setSummary(parsed.result);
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
      console.error('Error summarizing notes:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            AI Note Summarizer
          </CardTitle>
          <p className="text-muted-foreground">
            Transform your learning notes into structured summaries with key insights
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Your Notes
            </label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your learning notes here... Include concepts, code examples, key takeaways, etc."
              className="min-h-[200px]"
            />
          </div>

          {!summary && !loading && (
            <Button 
              onClick={summarizeNotes} 
              className="w-full"
              disabled={!content.trim()}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Summarize Notes with AI
            </Button>
          )}

          {loading && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Analyzing your notes...</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {summary && (
        <div className="space-y-4">
          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{summary.summary}</p>
            </CardContent>
          </Card>

          {/* Key Points */}
          {summary.keyPoints && summary.keyPoints.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-600" />
                  Key Points
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {summary.keyPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-yellow-600 mt-2 flex-shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Concepts */}
          {summary.concepts && summary.concepts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Programming Concepts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {summary.concepts.map((concept, index) => (
                    <Badge key={index} variant="secondary">
                      {concept}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Items */}
          {summary.actionItems && summary.actionItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-600" />
                  Action Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {summary.actionItems.map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <div className="w-4 h-4 rounded border mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {summary.tags && summary.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {summary.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Button onClick={summarizeNotes} variant="outline" className="w-full">
            <Sparkles className="h-4 w-4 mr-2" />
            Re-analyze Notes
          </Button>
        </div>
      )}
    </div>
  );
}
