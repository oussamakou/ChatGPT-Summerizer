'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, FileText, CheckSquare, Lightbulb, Copy, MessageSquare, Link, Download, Mail, FileDown, Database } from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  formatForNotion,
  formatForEmail,
  formatAsMarkdown,
  formatAsJSON,
  downloadFile,
  generateFilename
} from '@/lib/export-formatters';

interface ProcessedData {
  summary: {
    executive_summary: string;
    key_points: string[];
    main_conclusions: string[];
    context: {
      topic: string;
      length_estimate: string;
      primary_goal: string;
    };
  };
  todos: {
    immediate: Array<{
      title: string;
      specific: string;
      measurable: string;
      assignable: string;
      realistic: string;
      time_bound: string;
    }>;
    short_term: Array<{
      title: string;
      specific: string;
      measurable: string;
      assignable: string;
      realistic: string;
      time_bound: string;
    }>;
    long_term: Array<{
      title: string;
      specific: string;
      measurable: string;
      assignable: string;
      realistic: string;
      time_bound: string;
    }>;
    prerequisites: string[];
  };
  insights: {
    patterns: string[];
    decisions: Array<{ topic: string; outcome: string }>;
    quick_wins: string[];
    strategic_opportunities: string[];
    risks: string[];
    follow_up_questions: string[];
    resource_needs: string[];
  };
}

export default function Home() {
  const [inputMode, setInputMode] = useState<'text' | 'url'>('text');
  const [conversation, setConversation] = useState('');
  const [url, setUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedData, setProcessedData] = useState<ProcessedData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleProcess = async () => {
    if (inputMode === 'text') {
      if (!conversation.trim()) {
        toast.error('Please enter a conversation to process');
        return;
      }
      if (conversation.length < 100) {
        toast.error('Conversation must be at least 100 characters long');
        return;
      }
    } else {
      if (!url.trim()) {
        toast.error('Please enter a ChatGPT URL to process');
        return;
      }
      if (!url.includes('chatgpt.com/share/') && !url.includes('chat.openai.com/share/')) {
        toast.error('Please enter a valid ChatGPT shared conversation URL');
        return;
      }
    }

    setIsProcessing(true);
    setError(null);
    setProcessedData(null);

    try {
      const body = inputMode === 'text' 
        ? { conversation } 
        : { url };

      const response = await fetch('/api/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Processing failed');
      }

      setProcessedData(result.data);
      toast.success('Conversation processed successfully!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const handleExport = (format: 'notion' | 'email' | 'markdown' | 'json') => {
    if (!processedData) return;

    let content: string;
    let filename: string;
    let mimeType: string;

    switch (format) {
      case 'notion':
        content = formatForNotion(processedData);
        filename = generateFilename(processedData, 'md');
        mimeType = 'text/markdown';
        toast.success('Notion format copied to clipboard!');
        navigator.clipboard.writeText(content);
        return; // For Notion, we copy to clipboard instead of downloading

      case 'email':
        content = formatForEmail(processedData);
        filename = generateFilename(processedData, 'txt');
        mimeType = 'text/plain';
        toast.success('Email format copied to clipboard!');
        navigator.clipboard.writeText(content);
        return; // For email, we copy to clipboard instead of downloading

      case 'markdown':
        content = formatAsMarkdown(processedData);
        filename = generateFilename(processedData, 'md');
        mimeType = 'text/markdown';
        break;

      case 'json':
        content = formatAsJSON(processedData);
        filename = generateFilename(processedData, 'json');
        mimeType = 'application/json';
        break;

      default:
        return;
    }

    downloadFile(content, filename, mimeType);
    toast.success(`${format.charAt(0).toUpperCase() + format.slice(1)} file downloaded!`);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">ChatGPT Conversation Summarizer</h1>
        <p className="text-lg text-muted-foreground mb-6">
          Transform messy ChatGPT conversations into structured summaries, SMART to-dos, and actionable insights
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Process ChatGPT Conversation</CardTitle>
              <CardDescription>
                Choose how you want to input your ChatGPT conversation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Input Mode Tabs */}
              <div className="flex space-x-2 p-1 bg-muted rounded-lg">
                <Button
                  variant={inputMode === 'text' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setInputMode('text')}
                  className="flex items-center gap-2 flex-1"
                >
                  <MessageSquare className="h-4 w-4" />
                  Paste Text
                </Button>
                <Button
                  variant={inputMode === 'url' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setInputMode('url')}
                  className="flex items-center gap-2 flex-1"
                >
                  <Link className="h-4 w-4" />
                  From URL
                </Button>
              </div>

              {inputMode === 'text' ? (
                <>
                  <Textarea
                    placeholder="User: I need help planning my product launch...

ChatGPT: I'd be happy to help you plan your product launch. Let's break this down into key areas..."
                    value={conversation}
                    onChange={(e) => setConversation(e.target.value)}
                    className="min-h-[300px] resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {conversation.length} characters
                    </div>
                    <Button 
                      onClick={handleProcess} 
                      disabled={isProcessing || conversation.length < 100}
                      size="lg"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        'Process Conversation'
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">ChatGPT Shared URL</label>
                    <Textarea
                      placeholder="https://chatgpt.com/share/12345678-1234-1234-1234-123456789abc"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="min-h-[100px] resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      Paste the shared link from ChatGPT (click Share button in ChatGPT, then copy the link)
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {url ? 'URL provided' : 'No URL provided'}
                    </div>
                    <Button 
                      onClick={handleProcess} 
                      disabled={isProcessing || !url.trim()}
                      size="lg"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing URL...
                        </>
                      ) : (
                        'Process URL'
                      )}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          {error && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-600">Error</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-red-600">{error}</p>
              </CardContent>
            </Card>
          )}

          {processedData && (
            <>
              {/* Export Options Header */}
              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Analysis Complete! 🎉</CardTitle>
                      <CardDescription>
                        Copy to clipboard or download in your preferred format
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="default" className="gap-2">
                          <Download className="h-4 w-4" />
                          Export Options
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>Copy to Clipboard</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleExport('notion')} className="gap-2">
                          <FileText className="h-4 w-4" />
                          Notion Format
                          <span className="ml-auto text-xs text-muted-foreground">Copy</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport('email')} className="gap-2">
                          <Mail className="h-4 w-4" />
                          Email Template
                          <span className="ml-auto text-xs text-muted-foreground">Copy</span>
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        
                        <DropdownMenuLabel>Download Files</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleExport('markdown')} className="gap-2">
                          <FileDown className="h-4 w-4" />
                          Markdown (.md)
                          <span className="ml-auto text-xs text-muted-foreground">Download</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport('json')} className="gap-2">
                          <Database className="h-4 w-4" />
                          JSON Data (.json)
                          <span className="ml-auto text-xs text-muted-foreground">Download</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
              </Card>

              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Summary
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(`SUMMARY

Executive Summary: ${processedData.summary.executive_summary}

Key Points:
${processedData.summary.key_points.map(point => `• ${point}`).join('\n')}

Main Conclusions:
${processedData.summary.main_conclusions.map(conclusion => `• ${conclusion}`).join('\n')}`)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Executive Summary</h4>
                    <p className="text-sm">{processedData.summary.executive_summary}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Key Points</h4>
                    <ul className="text-sm space-y-1">
                      {processedData.summary.key_points.map((point, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-muted-foreground">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Context</h4>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{processedData.summary.context.topic}</Badge>
                      <Badge variant="outline">{processedData.summary.context.length_estimate}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* To-Dos */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckSquare className="h-5 w-5" />
                    SMART To-Do List
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(`SMART TO-DO LIST

IMMEDIATE ACTIONS (24-48h):
${processedData.todos.immediate.map((task, i) => `${i + 1}. ${task.title}
   - Specific: ${task.specific}
   - Measurable: ${task.measurable}
   - Time-bound: ${task.time_bound}`).join('\n\n')}

SHORT-TERM GOALS (1-2 weeks):
${processedData.todos.short_term.map((task, i) => `${i + 1}. ${task.title}
   - Specific: ${task.specific}
   - Measurable: ${task.measurable}
   - Time-bound: ${task.time_bound}`).join('\n\n')}

LONG-TERM OBJECTIVES (1+ months):
${processedData.todos.long_term.map((task, i) => `${i + 1}. ${task.title}
   - Specific: ${task.specific}
   - Measurable: ${task.measurable}
   - Time-bound: ${task.time_bound}`).join('\n\n')}${processedData.todos.prerequisites.length > 0 ? '\n\nPREREQUISITES:\n' + processedData.todos.prerequisites.map(prereq => `• ${prereq}`).join('\n') : ''}`)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {processedData.todos.immediate.length > 0 && (
                    <div>
                      <Badge className="mb-2">Immediate (24-48h)</Badge>
                      <div className="space-y-2">
                        {processedData.todos.immediate.map((task, i) => (
                          <div key={i} className="p-3 border rounded-lg bg-red-50 border-red-200">
                            <h5 className="font-medium text-sm">{task.title}</h5>
                            <p className="text-xs text-muted-foreground mt-1">{task.specific}</p>
                            <p className="text-xs text-green-600 mt-1">⏰ {task.time_bound}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {processedData.todos.short_term.length > 0 && (
                    <div>
                      <Badge variant="secondary" className="mb-2">Short-term (1-2 weeks)</Badge>
                      <div className="space-y-2">
                        {processedData.todos.short_term.map((task, i) => (
                          <div key={i} className="p-3 border rounded-lg">
                            <h5 className="font-medium text-sm">{task.title}</h5>
                            <p className="text-xs text-muted-foreground mt-1">{task.specific}</p>
                            <p className="text-xs text-green-600 mt-1">⏰ {task.time_bound}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {processedData.todos.long_term.length > 0 && (
                    <div>
                      <Badge variant="outline" className="mb-2">Long-term (1+ months)</Badge>
                      <div className="space-y-2">
                        {processedData.todos.long_term.map((task, i) => (
                          <div key={i} className="p-3 border rounded-lg">
                            <h5 className="font-medium text-sm">{task.title}</h5>
                            <p className="text-xs text-muted-foreground mt-1">{task.specific}</p>
                            <p className="text-xs text-green-600 mt-1">⏰ {task.time_bound}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    Strategic Insights
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(`STRATEGIC INSIGHTS

${processedData.insights.quick_wins.length > 0 ? `QUICK WINS:
${processedData.insights.quick_wins.map(win => `• ${win}`).join('\n')}

` : ''}${processedData.insights.strategic_opportunities.length > 0 ? `STRATEGIC OPPORTUNITIES:
${processedData.insights.strategic_opportunities.map(opp => `• ${opp}`).join('\n')}

` : ''}${processedData.insights.patterns.length > 0 ? `PATTERNS IDENTIFIED:
${processedData.insights.patterns.map(pattern => `• ${pattern}`).join('\n')}

` : ''}${processedData.insights.decisions.length > 0 ? `KEY DECISIONS:
${processedData.insights.decisions.map(decision => `• ${decision.topic}: ${decision.outcome}`).join('\n')}

` : ''}${processedData.insights.risks.length > 0 ? `RISKS TO CONSIDER:
${processedData.insights.risks.map(risk => `• ${risk}`).join('\n')}

` : ''}${processedData.insights.resource_needs.length > 0 ? `RESOURCE NEEDS:
${processedData.insights.resource_needs.map(resource => `• ${resource}`).join('\n')}

` : ''}${processedData.insights.follow_up_questions.length > 0 ? `FOLLOW-UP QUESTIONS:
${processedData.insights.follow_up_questions.map(question => `• ${question}`).join('\n')}` : ''}`)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {processedData.insights.quick_wins.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-green-600">Quick Wins</h4>
                      <ul className="text-sm space-y-1">
                        {processedData.insights.quick_wins.map((win, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-green-500">✓</span>
                            <span>{win}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {processedData.insights.strategic_opportunities.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-blue-600">Strategic Opportunities</h4>
                      <ul className="text-sm space-y-1">
                        {processedData.insights.strategic_opportunities.map((opp, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-blue-500">🎯</span>
                            <span>{opp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {processedData.insights.risks.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-red-600">Potential Risks</h4>
                      <ul className="text-sm space-y-1">
                        {processedData.insights.risks.map((risk, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-red-500">⚠️</span>
                            <span>{risk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
