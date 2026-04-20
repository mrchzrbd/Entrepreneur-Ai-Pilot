export interface Insight {
  title: string;
  detail: string;
  frequency: string;
  category?: string;
}

export interface Priority {
  rank: number;
  item: string;
  urgency: 'high' | 'medium' | 'low';
  impact: string;
  effort?: 'low' | 'medium' | 'high';
}

export interface Action {
  action: string;
  why: string;
  timeframe: string;
  category?: string;
  completed?: boolean;
}

export interface SentimentPoint {
  period: string;
  score: number;
  label: 'positive' | 'neutral' | 'negative';
  note: string;
}

export interface RevenuePoint {
  month: string;
  actual?: number;
  projected?: number;
}

export interface DecisionOption {
  option: string;
  pros: string[];
  cons: string[];
  dataSupport: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface Decision {
  question: string;
  recommendation: string;
  confidence: number;
  reasoning: string;
  options: DecisionOption[];
  verdict: 'yes' | 'no' | 'wait' | 'conditional';
}

export interface AnalysisResult {
  summary: string;
  topSignal: string;
  insights: Insight[];
  priorities: Priority[];
  actions: Action[];
  sentiment?: SentimentPoint[];
  revenueData?: RevenuePoint[];
  keyMetrics?: { label: string; value: string; trend: 'up' | 'down' | 'flat'; }[];
  topThemes?: string[];
  riskFlags?: string[];
  opportunities?: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  inputPreview: string;
  results: AnalysisResult;
  source: 'text' | 'csv' | 'whatsapp';
  wordCount?: number;
}
