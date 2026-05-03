export type RemoteType = 'remote' | 'hybrid' | 'onsite';

export type ApplicationStatus =
  | 'bookmarked'
  | 'applied'
  | 'online_assessment'
  | 'phone_screen'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn';

export type RecommendationTier = 'reach' | 'match' | 'safety';
export type RecommendationStatus = 'unseen' | 'saved' | 'applied' | 'dismissed';

export interface Profile {
  id: string;
  full_name: string | null;
  university: string | null;
  graduation_year: number | null;
  gpa: number | null;
  major: string | null;
  preferences: Record<string, unknown> | null;
  created_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  file_url: string | null;
  parsed_data: ParsedResume | null;
  is_primary: boolean;
  created_at: string;
}

export interface ParsedResume {
  full_name: string;
  email: string;
  phone: string;
  university: string;
  graduation_year: number;
  gpa: number | null;
  major: string;
  skills: string[];
  languages: string[];
  experience: {
    company: string;
    role: string;
    start: string;
    end: string;
    bullets: string[];
  }[];
  projects: {
    name: string;
    description: string;
    tech: string[];
  }[];
  education: {
    institution: string;
    degree: string;
    year: number;
  }[];
  certifications: string[];
}

export interface Application {
  id: string;
  user_id: string;
  company_name: string;
  role_title: string;
  location: string | null;
  remote_type: RemoteType | null;
  status: ApplicationStatus;
  date_applied: string | null;
  deadline: string | null;
  source_url: string | null;
  job_description: string | null;
  match_score: number | null;
  notes: string | null;
  resume_id: string | null;
  cover_letter_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  application_id: string;
  name: string | null;
  role: string | null;
  email: string | null;
  linkedin_url: string | null;
  notes: string | null;
}

export interface InterviewRound {
  id: string;
  application_id: string;
  round_type: string | null;
  scheduled_at: string | null;
  outcome: string | null;
  notes: string | null;
  prep_notes: string | null;
}

export interface CoverLetter {
  id: string;
  user_id: string;
  application_id: string | null;
  content: string | null;
  is_ai_generated: boolean;
  created_at: string;
}

export interface Recommendation {
  id: string;
  user_id: string;
  company_name: string | null;
  role_title: string | null;
  location: string | null;
  remote_type: string | null;
  job_description: string | null;
  source_url: string | null;
  match_score: number | null;
  tier: RecommendationTier | null;
  deadline: string | null;
  status: RecommendationStatus;
  posted_at: string | null;
  expires_at: string | null;
  created_at: string;
}
