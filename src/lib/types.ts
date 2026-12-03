export type PrivacyField =
  | "school"
  | "grade"
  | "location"
  | "email"
  | "socialLinks";

export type Project = {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  projectUrl?: string;
  startDate?: string;
  endDate?: string;
  public: boolean;
};

export type ExtractedField = {
  value: unknown;
  source: string;
  confidence: "high" | "medium" | "low";
  reviewed: boolean;
};

export type StudentProfile = {
  id: string;
  userId: string;
  slug: string;
  name: string;
  headline: string;
  bio: string;
  school: string;
  grade: string;
  location: string;
  subjects: string[];
  skills: string[];
  researchInterests: string[];
  achievements: string[];
  publications: string[];
  experience: string[];
  socialLinks: { label: string; url: string }[];
  portfolioLinks: { label: string; url: string }[];
  projects: Project[];
  isPublished: boolean;
  hasPublicConsent: boolean;
  consentVersion?: string;
  consentedAt?: string;
  withdrawnAt?: string;
  isBuildemicsResearcher: boolean;
  isDemo: boolean;
  isVerified: boolean;
  privacy: Record<PrivacyField, boolean>;
  extractedFields: Record<string, ExtractedField>;
  resume?: { originalFilename: string; storageKey: string; extractedText?: string; status: string; uploadedAt: string };
  createdAt: string;
  updatedAt: string;
};

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};
