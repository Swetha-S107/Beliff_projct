export enum UserTier {
  FREE = 'Free',
  PREMIUM = 'Premium'
}

export interface User {
  id: string;
  name: string;
  email: string;
  tier: UserTier;
}

export interface Crop {
  id: string;
  name: string;
  image: string;
  sowingTime: string;
  climate: string;
  soil: string;
  water: string;
  duration: string;
  steps: string[];
  fertilizer: string;
  category: 'Vegetable' | 'Fruit' | 'Grain' | 'Commercial' | 'Other';
  benefits?: string[];
}

export interface DiseaseAnalysis {
  diseaseName: string;
  isHealthy: boolean;
  description: string;
  treatment: string; // Premium only
  organicSolution: string; // Premium only
  pesticides: string[]; // Premium only
  prevention: string[]; // Premium only
  confidence: number;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  rainfall: string;
  location: string;
}

export interface ForumPost {
  id: string;
  author: string;
  title: string;
  content: string;
  category: 'General' | 'Disease' | 'Organic' | 'Market';
  likes: number;
  comments: number;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export type View = 'LANDING' | 'AUTH' | 'DASHBOARD' | 'DETECTOR' | 'LIBRARY' | 'WEATHER' | 'PROFILE' | 'FORUM' | 'CHATBOT';