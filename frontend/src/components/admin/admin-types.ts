export interface AdminSessionInfo {
  authenticated: true;
  username: string;
  csrfToken: string;
  expiresAt: string;
  absoluteExpiresAt: string;
}

export interface AdminOverviewData {
  counts: {
    skills: { total: number; published: number };
    projects: { total: number; published: number };
    experience: { total: number };
    education: { total: number };
    hackathons: { total: number };
    achievements: { total: number };
    certifications: { total: number };
    media: { total: number };
    messages: { total: number; unread: number };
  };
  authConfigured: boolean;
  authMode?: string;
  storageProvider?: "local" | "object";
}

export interface AdminProfileRecord {
  id: string;
  name: string;
  headline: string;
  tagline: string;
  location: string;
  email: string;
  bio: string;
  status: "draft" | "published";
}

export interface AdminSocialLink {
  id: string;
  label: string;
  href: string;
  icon: "github" | "linkedin";
  handle: string;
  order: number;
  status: "draft" | "published";
}

export interface AdminSettingsRecord {
  id: string;
  siteTitle: string;
  siteDescription: string;
  status: "draft" | "published";
  socialLinks: AdminSocialLink[];
}

export interface AdminResumeRecord {
  id: string;
  label: string;
  mediaId: string | null;
  isApprovedPublic: boolean;
  updatedNote: string;
  status: "draft" | "published";
}

export interface AdminMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
}

export interface AdminMediaRecord {
  id: string;
  url: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  altText: string;
  caption: string;
  visibility: "private" | "public";
  createdAt?: string;
}

export type GenericAdminRecord = Record<string, unknown> & {
  id: string;
  order?: number;
  status?: "draft" | "published";
};
