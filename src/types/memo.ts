export interface Memo {
  id: string;
  text: string;
  html?: string;
  reminder?: number;
  reminderDone?: boolean;
  createdAt: number;
  updatedAt: number;
  pinned: boolean;
  tags: string[];
  deletedAt?: number;
  folder?: string;
}
