
export interface Habit {
  id: string;
  name: string;
  completedDays: string[]; // Array of ISO dates (YYYY-MM-DD)
  icon: string;
}

export interface Goal {
  id: string;
  title: string;
  category: 'fitness' | 'learning' | 'career' | 'personal';
  isCompleted: boolean;
  completedAt?: string; // ISO date
}

export interface CalendarEvent {
  id: string;
  title: string;
  time: string; // HH:mm
  date: string; // YYYY-MM-DD
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string;
  type: 'income' | 'expense';
  description: string;
}

export interface Investment {
  id: string;
  amount: number; // Cost basis or current value if not tracked live
  quantity: number;
  symbol?: string; // e.g., AAPL, or weight for metals
  currentPrice?: number;
  category: 'akcje' | 'złoto' | 'srebro' | 'inne';
  name: string;
  date: string;
}

export interface FinancialGoal {
  targetAmount: number;
  deadline?: string;
}

export interface ClanMember {
  id: string;
  name: string;
  netWorth: number;
  streak: number;
  role: 'Leader' | 'Elder' | 'Member';
  isCurrentUser?: boolean;
  availableCash?: number;
  investedValue?: number;
  financialGoal?: number;
  investments?: Investment[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  type: 'text' | 'image' | 'audio';
  content: string; // text string, base64 for images/audio
  timestamp: string;
}

export interface Clan {
  id: string;
  name: string;
  tag: string;
  description: string;
  members: ClanMember[];
  messages: ChatMessage[];
  icon: string;
}

export interface Friend {
  id: string;
  name: string;
  code: string;
  status: 'online' | 'offline';
  avatar?: string;
  messages: ChatMessage[];
  streak?: number;
  netWorth?: number;
  completedTasksCount?: number;
  completedGoalsCount?: number;
  investments?: Investment[];
}

export interface ProfileData {
  category: string;
  bio: string;
}

/* Interface for tracking progress through images in the Progress tab */
export interface PhotoEntry {
  id: string;
  url: string;
  category: 'siłownia' | 'jedzenie' | 'pieniądze' | 'inne';
  date: string;
}

export type TabType = 'home' | 'progress' | 'finance' | 'friends' | 'me';
