export interface Domain {
  id: number
  name: string
  slug: string
  icon: string
  stack: string
  description?: string
  supervisor_id?: number | null
  supervisor_name?: string | null
  status: 'active' | 'recruiting'
  position: number
  active: boolean
  phases_count: number
  projects_count: number
  members_count: number
}

export interface Phase {
  id: number
  domain_id: number
  position: number
  title: string | null
  subtitle: string | null
  description: string | null
  emoji: string
  duration_hours: number | null
  status: 'draft' | 'published'
  is_empty: boolean
  projects_count?: number
  certifications_count?: number
  youtube_count?: number
  labs_count?: number
}

export interface Project {
  id: number
  phase_id: number
  position: number
  title: string | null
  short_description: string | null
  full_description?: string | null
  stack: string[]
  difficulty: number
  duration_hours: number | null
  professional_context?: string | null
  learning_objectives?: string[]
  methodology_steps?: { title: string; duration?: string; description: string }[]
  success_criteria?: string[]
  pitfalls?: string[]
  pdf_cahier_url?: string | null
  zip_starter_url?: string | null
  video_demo_url?: string | null
  cover_image_url?: string | null
  status: 'draft' | 'published'
  views_count: number
  students_started: number
  created_at?: string
  updated_at?: string
  phase?: { id: number; title: string | null; position: number }
  domain?: { id: number; name: string; slug: string; icon: string }
  // Specs PDF enrichi
  specs_pdf_url?: string | null
  specs_pdf_name?: string | null
  specs_pdf_pages?: number | null
  specs_pdf_size?: number | null
  specs_uploaded_at?: string | null
  specs_uploaded_by?: string | null
  // Photos + pages
  screenshots?: string[]
  explanation_pages?: ExplanationPage[]
}

export type GuideCategory = 'prompts' | 'rapports' | 'cv'

export interface Guide {
  id: number
  category: GuideCategory
  slug: string
  title: string
  subtitle?: string | null
  emoji?: string | null
  content?: string
  reading_time?: number | null
  tags?: string[]
  position: number
  created_at?: string
  updated_at?: string
}

export interface ExplanationPage {
  id: number
  project_id: number
  title: string
  subtitle?: string | null
  slug: string
  content?: string
  reading_time?: number | null
  emoji?: string | null
  cover_image_url?: string | null
  order: number
  created_at?: string
  updated_at?: string
}

export interface User {
  id: number
  email?: string
  first_name?: string | null
  last_name?: string | null
  full_name: string
  role: 'admin' | 'supervisor' | 'subscriber'
  main_domain_id?: number | null
  main_domain?: { id: number; name: string; slug: string; icon: string } | null
  subscription_active: boolean
  subscription_expires_at?: string | null
  subscription_tier: string
  school?: string | null
  city?: string | null
  bio?: string | null
  avatar_url?: string | null
  linkedin_url?: string | null
  github_url?: string | null
  public_profile: boolean
  active: boolean
  phone?: string | null
  whatsapp?: string | null
  created_at?: string
}

export type OfferType = 'stage' | 'pfe' | 'stage_ete' | 'alternance' | 'cdi' | 'cdd' | 'freelance'
export type Country = 'TN' | 'FR' | 'CA'

export interface Company {
  id: number
  name: string
  slug: string
  logo_url?: string | null
  website?: string | null
  country: Country
  description?: string | null
  contact_email?: string | null
  contact_phone?: string | null
  created_at?: string
  active_offers_count?: number
}

export interface CompanyBrief {
  id: number
  name: string
  slug: string
  logo_url?: string | null
  country: Country
}

export interface OfferListResponse {
  offers: Offer[]
  total: number
  page: number
  per_page: number
  pages: number
}

export interface Offer {
  id: number
  domain_id?: number | null
  domain?: { id: number; name: string; slug: string; icon: string } | null
  company_id?: number | null
  company_ref?: CompanyBrief | null
  title: string
  type: OfferType
  company: string
  company_logo_url?: string | null
  company_website?: string | null
  company_description?: string | null
  country?: Country
  location?: string
  remote?: 'no' | 'partial' | 'full' | null
  duration?: string
  start_date?: string | null
  remuneration?: string
  description?: string
  profile_required?: string
  competencies?: string[]
  tags?: string[]
  requirements?: string[]
  contact_email: string
  contact_name?: string
  contact_title?: string
  email_subject_template?: string
  email_body_template?: string
  closing_date?: string
  views_count: number
  applications_count: number
  active: boolean
  published?: boolean
  created_at?: string
}

export interface UserCV {
  id: number
  user_id: number
  cv_url: string
  original_filename?: string
  description?: string
  feedback_text?: string
  feedback_by_id?: number
  feedback_at?: string
  status: 'pending' | 'in_review' | 'completed'
  created_at: string
  deadline: string
  is_urgent: boolean
  user?: { id: number; full_name: string; main_domain_id?: number }
}

export interface UserReport {
  id: number
  user_id: number
  report_url: string
  original_filename?: string
  description?: string
  report_type: 'pfe' | 'stage' | 'projet' | 'autre'
  feedback_text?: string
  feedback_by_id?: number
  feedback_at?: string
  status: 'pending' | 'in_review' | 'completed'
  created_at: string
  deadline: string
  is_urgent: boolean
  user?: { id: number; full_name: string; main_domain_id?: number }
}

export interface Certification {
  id: number
  name: string
  organism?: string
  url?: string
  level?: string
  is_free: boolean
}

export interface YoutubeChannel {
  id: number
  name: string
  url?: string
  description?: string
  language?: string
}

export interface Lab {
  id: number
  name: string
  url?: string
  description?: string
  is_free: boolean
  pricing?: string
}

export interface Review {
  id: number
  user_id?: number | null
  author_name: string
  author_title?: string | null
  author_avatar_url?: string | null
  rating: number
  content: string
  published: boolean
  featured: boolean
  created_at?: string
}
