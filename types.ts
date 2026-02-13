
export interface Task {
  id: string;
  title: string;
  description: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  color: string;
  isGmailImport?: boolean;
  conflictingWith?: string[]; // IDs of tasks this one overlaps with
  completed?: boolean;
}

export interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  media: MediaItem[];
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string; // Base64 or Blob URL
  name: string;
}

export interface GoalStep {
  id: string;
  title: string;
  completed: boolean;
  subSteps: GoalStep[];
}

export interface Goal {
  id: string;
  title: string;
  targetDate: string;
  progress: number; // Calculated based on steps
  steps: GoalStep[];
  isArchived?: boolean;
}

export interface GmailMessage {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  date: string;
  isRead: boolean;
}

export type AppTab = 'calendar' | 'diary' | 'goals' | 'gmail';
