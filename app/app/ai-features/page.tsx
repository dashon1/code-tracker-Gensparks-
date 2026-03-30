
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AIAssistantChat } from '@/components/ai-assistant-chat';
import { SmartRecommendations } from '@/components/smart-recommendations';
import { ProgressInsights } from '@/components/progress-insights';
import { NoteSummarizer } from '@/components/note-summarizer';
import { Bot, Sparkles, BarChart3, FileText } from 'lucide-react';

type ActiveTab = 'assistant' | 'recommendations' | 'insights' | 'summarizer';

export default function AIFeaturesPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('assistant');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">AI-Powered Learning Assistant</h1>
          <p className="text-muted-foreground">
            Loading your AI-powered features...
          </p>
        </div>
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  const tabs = [
    { id: 'assistant' as ActiveTab, label: 'AI Assistant', icon: Bot },
    { id: 'recommendations' as ActiveTab, label: 'Smart Recommendations', icon: Sparkles },
    { id: 'insights' as ActiveTab, label: 'Progress Insights', icon: BarChart3 },
    { id: 'summarizer' as ActiveTab, label: 'Note Summarizer', icon: FileText },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">AI-Powered Learning Assistant</h1>
        <p className="text-muted-foreground">
          Enhance your coding education with intelligent insights, personalized recommendations, and AI-powered analysis
        </p>
      </div>

      {/* Custom Tab Navigation */}
      <div className="border-b">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {activeTab === 'assistant' && <AIAssistantChat />}
        {activeTab === 'recommendations' && <SmartRecommendations />}
        {activeTab === 'insights' && <ProgressInsights />}
        {activeTab === 'summarizer' && <NoteSummarizer />}
      </div>
    </div>
  );
}
