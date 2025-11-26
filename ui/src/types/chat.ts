export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokenCost?: {
    input: number;
    output: number;
  };
}

export interface ClaudeResponse {
  content: Array<{
    type: string;
    text: string;
  }>;
  model: string;
  role: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
  totalCost?: number;
}

export interface Project {
  id: string;
  name: string;
  chatIds: string[];
}