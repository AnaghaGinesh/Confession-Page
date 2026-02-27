export interface Comment {
  id: string;
  confession_id: string;
  text: string;
  timestamp: string;
}

export interface Confession {
  id: string;
  text: string;
  mood: string;
  reactions: number;
  timestamp: string;
  comments: Comment[];
}

export type Mood = 'Love' | 'Heartbreak' | 'Crush' | 'Regret';

export const MOODS: { label: Mood; emoji: string; color: string }[] = [
  { label: 'Love', emoji: '❤️', color: 'bg-red-100 text-red-600' },
  { label: 'Heartbreak', emoji: '💔', color: 'bg-gray-100 text-gray-600' },
  { label: 'Crush', emoji: '😊', color: 'bg-pink-100 text-pink-600' },
  { label: 'Regret', emoji: '😢', color: 'bg-blue-100 text-blue-600' },
];
