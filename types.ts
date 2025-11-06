
export interface DesignStyle {
  name: string;
  prompt: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
