export type Role = 'Organization' | 'Admin';

export interface User {
  id: string;
  email: string;
  role: Role;
}

export type ContentType = 'Unauthorized' | 'Modified' | 'Safe';
export type RiskLevel = 'High' | 'Medium' | 'Low';
export type Platform = 'YouTube' | 'Instagram' | 'TikTok' | 'Twitter' | 'Facebook';

export interface MediaUpload {
  id: string;
  name: string;
  type: 'video' | 'image';
  url: string;
  timestamp: string;
  fingerprint?: string;
  status: 'processing' | 'completed' | 'failed';
}

export interface DetectionResult {
  id: string;
  uploadId: string;
  platform: Platform;
  title?: string;
  similarity: number;
  type: ContentType;
  thumbnail: string;
  sourceUrl?: string;
  status: 'pending' | 'takedown_sent' | 'marked_safe' | 'saved_for_review';
  riskLevel: RiskLevel;
  timestamp: string;
}

export interface Activity {
  id: string;
  type: 'upload' | 'detection' | 'action';
  message: string;
  timestamp: string;
}
