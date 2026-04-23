import { DetectionResult, Activity, Platform } from './types';

export const MOCK_DETECTIONS: DetectionResult[] = [
  {
    id: '1',
    uploadId: 'u1',
    platform: 'YouTube',
    title: 'SportShield: Full Match Analysis',
    similarity: 98,
    type: 'Unauthorized',
    thumbnail: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&q=80',
    sourceUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', // Sample video
    status: 'pending',
    riskLevel: 'High',
    timestamp: new Date().toISOString(),
  },
  {
    id: '2',
    uploadId: 'u1',
    platform: 'Instagram',
    title: 'Football Fan Reel #32',
    similarity: 45,
    type: 'Safe',
    thumbnail: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
    sourceUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
    status: 'marked_safe',
    riskLevel: 'Low',
    timestamp: new Date().toISOString(),
  },
  {
    id: '3',
    uploadId: 'u2',
    platform: 'TikTok',
    title: 'Leaked Gym Sequence 2024',
    similarity: 82,
    type: 'Unauthorized',
    thumbnail: 'https://images.unsplash.com/photo-1595435066249-c3052961003f?w=800&q=80',
    sourceUrl: 'https://www.w3schools.com/html/movie.mp4', // Sample video
    status: 'pending',
    riskLevel: 'Medium',
    timestamp: new Date().toISOString(),
  },
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    type: 'upload',
    message: 'New video "Final Match Highlights" uploaded.',
    timestamp: '2 mins ago',
  },
  {
    id: 'a2',
    type: 'detection',
    message: 'Unauthorized usage detected on YouTube.',
    timestamp: '15 mins ago',
  },
  {
    id: 'a3',
    type: 'action',
    message: 'Takedown request sent for Instagram post #442.',
    timestamp: '1 hour ago',
  },
];

export const MATCH_TEMPLATES = [
  { platform: 'YouTube', similarity: 96, riskLevel: 'High', type: 'Unauthorized' },
  { platform: 'Instagram', similarity: 38, riskLevel: 'Low', type: 'Safe' },
  { platform: 'TikTok', similarity: 89, riskLevel: 'High', type: 'Unauthorized' },
  { platform: 'Twitter', similarity: 74, riskLevel: 'Medium', type: 'Unauthorized' },
  { platform: 'Facebook', similarity: 42, riskLevel: 'Low', type: 'Safe' },
  { platform: 'YouTube', similarity: 82, riskLevel: 'Medium', type: 'Unauthorized' },
  { platform: 'Instagram', similarity: 91, riskLevel: 'High', type: 'Unauthorized' },
  { platform: 'TikTok', similarity: 55, riskLevel: 'Low', type: 'Safe' },
] as const;

export const CONTENT_DATASET = [
  {
    id: 'ds1',
    thumbnail: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80',
    platform: 'YouTube',
    title: 'Match Highlights - Final Over',
    type: 'video'
  },
  {
    id: 'ds2',
    thumbnail: 'https://images.unsplash.com/photo-1518005020250-675f0f0857ee?w=800&q=80',
    platform: 'Instagram',
    title: 'Fan Reel: Best Goals',
    type: 'video'
  },
  {
    id: 'ds3',
    thumbnail: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?w=800&q=80',
    platform: 'TikTok',
    title: 'Stadium Reaction',
    type: 'video'
  },
  {
    id: 'ds4',
    thumbnail: 'https://images.unsplash.com/photo-1461896735918-0420df200888?w=800&q=80',
    platform: 'Twitter',
    title: 'Action Sequence Clip',
    type: 'video'
  },
  {
    id: 'ds5',
    thumbnail: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a27?w=800&q=80',
    platform: 'Facebook',
    title: 'Live Stream Extract',
    type: 'video'
  },
  {
    id: 'ds6',
    thumbnail: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
    platform: 'YouTube',
    title: 'Full Match Archive',
    type: 'video'
  },
  {
    id: 'ds7',
    thumbnail: 'https://images.unsplash.com/photo-1541252260730-0412e3e216d5?w=800&q=80',
    platform: 'Instagram',
    title: 'Player Interview Edit',
    type: 'video'
  },
  {
    id: 'ds8',
    thumbnail: 'https://images.unsplash.com/photo-1552667466-07770ae110d0?w=800&q=80',
    platform: 'TikTok',
    title: 'Dressing Room Celebration',
    type: 'video'
  }
];

export const PLATFORM_COLORS: Record<Platform, string> = {
  YouTube: 'text-red-500',
  Instagram: 'text-pink-500',
  TikTok: 'text-black',
  Twitter: 'text-blue-400',
  Facebook: 'text-blue-600',
};

export const ANIME_CHARACTERS = [
  {
    name: 'Cricketer Kun',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cricket&backgroundColor=b6e3f4',
    position: 'bottom-4 right-4',
  },
  {
    name: 'Footballer Chan',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=football&backgroundColor=ffdfbf',
    position: 'top-20 left-4',
  },
  {
    name: 'Tennis Senpai',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tennis&backgroundColor=d1d4f9',
    position: 'bottom-20 left-10',
  },
  {
    name: 'Basketball Kohai',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=basketball&backgroundColor=ffd5dc',
    position: 'top-40 right-10',
  },
];
