
export type TabType = 'home' | 'live' | 'movies' | 'gaming';
export type VideoQuality = '480p' | '720p' | '1080p' | '4K';

export interface Channel {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  videoUrl: string;
  country: string;
  isPremium?: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
}

export interface PrivacySettings {
  pin: string | null;
  hideLive: boolean;
  hideMovies: boolean;
  hideGaming: boolean;
  hideNewMovies: boolean;
  hiddenCountries: string[];
  hiddenChannelIds: string[];
}

export interface UnlockedContent {
  [contentId: string]: number; // ID to expiry timestamp
}
