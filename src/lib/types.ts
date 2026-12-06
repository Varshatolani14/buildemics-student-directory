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

export type SkillGroup = {
  category: string;
  skills: string[];
};

export type ExperienceEntry = {
  id: string;
  title: string;
  organization: string;
  location: string;
  period: string;
  details: string[];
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
  skillGroups?: SkillGroup[];
  researchInterests: string[];
  achievements: string[];
  publications: string[];
  experience: string[];
  experienceEntries?: ExperienceEntry[];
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
  resume?: { originalFilename: string; storageKey: string; extractedText?: string; status: string; uploadedAt: string; parserVersion?: number };
  createdAt: string;
  updatedAt: string;
};

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};
