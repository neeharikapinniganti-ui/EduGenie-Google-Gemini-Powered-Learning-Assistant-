export type TabType = 'qa' | 'explain' | 'summarize' | 'quiz' | 'roadmap' | 'saved';

export interface AnswerResponse {
  answer: string;
  explanation: string;
  keyFacts: string[];
  followUpQuestions: string[];
}

export interface StepItem {
  step: string;
  description: string;
}

export interface ExplainResponse {
  concept: string;
  summary: string;
  keyTakeaways: string[];
  analogy: string;
  realWorldExample: string;
  stepByStepBreakdown: StepItem[];
}

export interface VocabItem {
  term: string;
  definition: string;
}

export interface SummarizeResponse {
  summary: string;
  bulletPoints: string[];
  keyVocabulary: VocabItem[];
  oneLineTakeaway: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
}

export interface QuizResponse {
  title: string;
  topic: string;
  difficulty: string;
  questions: QuizQuestion[];
}

export interface RoadmapStage {
  stage: string;
  subtitle: string;
  estimatedTime: string;
  topics: string[];
  recommendedProjects: string[];
  keySkillsGained: string[];
}

export interface RoadmapResponse {
  title: string;
  topic: string;
  estimatedDuration: string;
  overview: string;
  roadmap: RoadmapStage[];
  studyTips: string[];
  recommendedResources: string[];
}

export interface SavedNote {
  id: string;
  title: string;
  category: 'qa' | 'explain' | 'summarize' | 'quiz' | 'roadmap';
  content: string;
  timestamp: number;
  details?: any;
}
