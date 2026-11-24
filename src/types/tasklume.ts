export type CategorySlug = 'pdf' | 'image' | 'text' | 'calculators' | 'developer' | 'ai';

export type ProcessingMode = 'local' | 'server-ai';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: string;
  name: string;
  shortDescription: string;
  category: CategorySlug;
  processingMode: ProcessingMode;
  keywords: string[];
  synonyms: string[];
  popular?: boolean;
  recent?: boolean;
  instructions: string[];
  exampleUsage: {
    inputLabel: string;
    outputLabel: string;
    summary: string;
  };
  faqs: ToolFaq[];
  explanatoryContent: {
    heading: string;
    paragraphs: string[];
  };
  relatedSlugs: string[];
}

export interface CategoryDefinition {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  processingNote: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideArticle {
  slug: string;
  title: string;
  summary: string;
  category: CategorySlug;
  readMinutes: number;
  publishedAt: string;
  sections: GuideSection[];
  relatedToolSlugs: string[];
}

export interface SearchMatch {
  tool: ToolDefinition;
  score: number;
  matchedTerm?: string;
}
