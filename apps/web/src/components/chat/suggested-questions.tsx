'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, HelpCircle, FileText, Search } from 'lucide-react';

interface SuggestedQuestionsProps {
  onQuestionClick: (question: string) => void;
  hasDocuments: boolean;
}

export function SuggestedQuestions({
  onQuestionClick,
  hasDocuments,
}: SuggestedQuestionsProps) {
  const generalQuestions = [
    'What is this document about?',
    'Summarize the main points',
    'What are the key findings?',
    'Explain this in simple terms',
  ];

  const documentQuestions = [
    'What are the main topics covered?',
    'Can you extract key quotes?',
    'What questions does this raise?',
    'How does this relate to other documents?',
  ];

  const questions = hasDocuments ? documentQuestions : generalQuestions;

  if (!hasDocuments) {
    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-lg">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            <span>Get Started</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Upload documents to start asking questions and get AI-powered
              insights.
            </p>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />
              <span>Supports PDF, Word, and text files</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-lg">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          <span>Suggested Questions</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {questions.map((question, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-auto p-3 text-left justify-start hover:bg-accent"
              onClick={() => onQuestionClick(question)}
            >
              <div className="flex items-start space-x-2">
                <HelpCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{question}</span>
              </div>
            </Button>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />
            <span>Or ask your own question about the uploaded documents</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


