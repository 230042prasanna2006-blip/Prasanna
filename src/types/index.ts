export type TechCategory =
  | 'AI'
  | 'DSA'
  | 'Java'
  | 'HLD'
  | 'Cybersecurity'
  | 'Cloud'
  | 'Hardware'
  | 'Career'
  | 'Other';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface Reel {
  id: string;
  title: string;
  category: string;
  creator: {
    name: string;
    handle: string;
    avatar: string;
    badge?: string;
  };
  durationSeconds: number;
  stats: {
    likes: number;
    comments: number;
    shares: number;
    saves: number;
  };
  theme: {
    gradient: string;
    accentColor: string;
    ambientBg: string;
    pattern: 'code' | 'city' | 'interview' | 'hardware' | 'gaming' | 'cloud' | 'security' | 'food';
  };
  tags: string[];
  transcript: string;
  description: string;
  isTrapTarget?: boolean;
  visualHook: string;
  audioTrackName: string;
}

export interface UserEngagement {
  watchPercent: number;
  liked: boolean;
  saved: boolean;
  skipped: boolean;
  commentsCount: number;
}

export interface ShallowTrapComparison {
  naiveRecommendation: string;
  trapExplanation: string;
  deepAgentAdvantage: string;
}

export interface MicroLesson {
  coreConcept: string;
  keyTakeaway: string;
  realWorldApplication: string;
}

export interface RecommendationOutput {
  currentReel: string;
  interestDetected: string;
  why: string;
  recommendedTechReel: string;
  category: TechCategory;
  whyThisRecommendation: string;
  difficulty: DifficultyLevel;
  confidence: ConfidenceLevel;
  shallowTrapComparison?: ShallowTrapComparison;
  microLesson?: MicroLesson;
  suggestedNextTopics?: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InteractiveReelScriptStep {
  timestamp: string;
  visualHook: string;
  narration: string;
}

export interface TechReelDeepDive {
  reelScript: InteractiveReelScriptStep[];
  visualSnippetType: 'code' | 'architecture' | 'benchmark' | 'memory-diagram';
  visualSnippetContent: string;
  quickQuiz: QuizQuestion;
  deepDiveRoadmap: string[];
}

export interface SessionAnalysis {
  overallPersona: string;
  latentAmbition: string;
  keywordTrapDetected: boolean;
  trapExplanation: string;
  hypeAvoidanceReport: string;
  educationalConversionRate: number;
  recommendations: RecommendationOutput[];
}
