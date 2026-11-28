export interface PageError {
  location: string;
  issue: string;
  correction: string;
}

export interface PageSolution {
  question: string;
  steps: string[];
  answer: string;
}

export interface AnalysisResult {
  subject: string;
  transcription: string;
  summary: string;
  errors: PageError[];
  solutions: PageSolution[];
  notes: string;
}

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}
