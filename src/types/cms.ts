import type { Timestamp } from 'firebase/firestore';
import { BRAND, type ServiceCategory } from '../data/portfolioData';

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface ReviewRecord {
  id: string;
  name: string;
  rating: number;
  feedback: string;
  status: ReviewStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type InquiryStatus = 'new' | 'replied' | 'archived';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  services: string[];
  budget: string;
  message: string;
  status: InquiryStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export const INQUIRY_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMin: 5,
  emailMax: 120,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phoneMax: 40,
  companyMax: 160,
  servicesMax: 8,
  budgetMin: 2,
  budgetMax: 80,
  messageMin: 10,
  messageMax: 2000,
} as const;

export interface ProjectRecord {
  id: string;
  title: string;
  category: ServiceCategory;
  categoryLabel?: string;
  secondaryCategory?: ServiceCategory;
  client: string;
  year: string;
  summary: string;
  liveUrl: string;
  imageUrl: string;
  videoUrl?: string;
  mutedVideo?: boolean;
  aspectHint?: 'vertical' | 'landscape';
  screenshots?: Array<{ url: string; caption?: string }>;
  deliverables: string[];
  published: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SiteConfigData {
  tagline: string;
  intro: string;
  availability: string;
  location: string;
  email: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  statProjects: string;
  statClients: string;
  statResponse: string;
  zaviyaarPhotoUrl: string;
  hassanPhotoUrl: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  tagline: BRAND.tagline,
  intro: BRAND.intro,
  availability: BRAND.availability,
  location: BRAND.location,
  email: BRAND.email,
  whatsappDisplay: BRAND.whatsappDisplay,
  whatsappUrl: BRAND.whatsappUrl,
  instagramHandle: BRAND.instagramHandle,
  instagramUrl: BRAND.instagramUrl,
  statProjects: 'TBD',
  statClients: 'TBD',
  statResponse: 'TBD',
  zaviyaarPhotoUrl: '',
  hassanPhotoUrl: '',
};

export function sanitizeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeMediaUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/assets/') &&
    !trimmed.startsWith('//') &&
    !trimmed.includes('..')
  ) {
    return trimmed;
  }
  return sanitizeHttpUrl(trimmed);
}

export function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domain "${hostname}" is not authorized in Firebase yet. Add "${hostname}" in Firebase Console → Authentication → Settings → Authorized domains, then refresh and try again.`;
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for this site in your browser bar and try again.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is disabled in Firebase. Enable Google under Firebase Console → Authentication → Sign-in method.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in popup was closed before completing login. Please try again.';
    case 'auth/network-request-failed':
      return 'Network error while signing in. Please check your connection and try again.';
    default: {
      const msg = error instanceof Error ? error.message : String(error);
      return code
        ? `Sign-in error (${code}): ${msg}`
        : `Sign-in failed: ${msg}`;
    }
  }
}
