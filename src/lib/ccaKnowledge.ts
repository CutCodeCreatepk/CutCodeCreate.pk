import type { ProjectRecord, SiteConfigData } from '../types/cms';

export interface CCAClientProjectContext {
  id: string;
  title: string;
  category: string;
  categoryLabel?: string;
  client: string;
  year: string;
  summary: string;
  liveUrl?: string;
  deliverables?: string[];
}

export interface CCAClientContext {
  tagline: string;
  intro: string;
  availability: string;
  location: string;
  email: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  projects: CCAClientProjectContext[];
}

export const CCA_WELCOME_MESSAGE =
  "Hey there! 👋 Welcome to CutCodeCreate. I'm CCA, your AI assistant. Looking for something creative? Let's make it happen!";

export const CCA_QUICK_PROMPTS = [
  'What services do you offer?',
  'Show me your best projects',
  'Tell me about the team',
  'I want to start a project',
] as const;

export function buildCCAContext(
  siteConfig: SiteConfigData,
  projects: ProjectRecord[],
): CCAClientContext {
  return {
    tagline: siteConfig.tagline.slice(0, 120),
    intro: siteConfig.intro.slice(0, 320),
    availability: siteConfig.availability.slice(0, 140),
    location: siteConfig.location.slice(0, 100),
    email: siteConfig.email.slice(0, 120),
    whatsappDisplay: siteConfig.whatsappDisplay.slice(0, 40),
    whatsappUrl: siteConfig.whatsappUrl.slice(0, 200),
    instagramHandle: siteConfig.instagramHandle.slice(0, 60),
    instagramUrl: siteConfig.instagramUrl.slice(0, 200),
    projects: projects.slice(0, 40).map((project) => ({
      id: project.id,
      title: project.title,
      category: project.category,
      categoryLabel: project.categoryLabel,
      client: project.client,
      year: project.year,
      summary: project.summary.slice(0, 320),
      liveUrl: project.liveUrl || undefined,
      deliverables: (project.deliverables || []).slice(0, 5),
    })),
  };
}
