export interface AIConfig {
  endpoint: string;
  model: string;
  apiKey: string;
}

export interface AIResult {
  memo: string;
  reminder?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
