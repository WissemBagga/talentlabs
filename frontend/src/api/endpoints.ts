import { api } from './client'
import type { Domain, Phase, Project, User, Offer, UserCV, UserReport, Certification, YoutubeChannel, Lab, Review, CompanyBrief, OfferListResponse, ExplanationPage, Guide, GuideCategory } from '@/types'

// --- Auth ---
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ user: User; access_token: string; refresh_token: string }>('/auth/login', { email, password }).then(r => r.data),
  register: (payload: { email: string; password: string; first_name: string; last_name: string; main_domain_id?: number; school?: string; city?: string }) =>
    api.post<{ user: User; access_token: string; refresh_token: string }>('/auth/register', payload).then(r => r.data),
  me: () => api.get<{ user: User }>('/auth/me').then(r => r.data.user),
  updateMe: (payload: Partial<User>) => api.patch<{ user: User }>('/auth/me', payload).then(r => r.data.user),
}

// --- Domains ---
export const domainsApi = {
  list: () => api.get<{ domains: Domain[] }>('/domains').then(r => r.data.domains),
  get: (slug: string) => api.get<{ domain: Domain; phases: Phase[] }>(`/domains/${slug}`).then(r => r.data),
  create: (data: Partial<Domain>) => api.post<{ domain: Domain }>('/domains', data).then(r => r.data.domain),
  update: (id: number, data: Partial<Domain>) => api.patch<{ domain: Domain }>(`/domains/${id}`, data).then(r => r.data.domain),
  delete: (id: number) => api.delete(`/domains/${id}`),
}

// --- Phases ---
export const phasesApi = {
  get: (id: number) => api.get<{
    phase: Phase
    domain: { id: number; name: string; slug: string; icon: string }
    projects: Project[]
    certifications: Certification[]
    youtube_channels: YoutubeChannel[]
    labs: Lab[]
  }>(`/phases/${id}`).then(r => r.data),
  create: (data: Partial<Phase> & { domain_id: number }) => api.post<{ phase: Phase }>('/phases', data).then(r => r.data.phase),
  update: (id: number, data: Partial<Phase>) => api.patch<{ phase: Phase }>(`/phases/${id}`, data).then(r => r.data.phase),
  delete: (id: number) => api.delete(`/phases/${id}`),
  reorder: (phases: { id: number; position: number }[]) => api.post('/phases/reorder', { phases }),
  addCertification: (phaseId: number, data: Partial<Certification>) =>
    api.post<{ certification: Certification }>(`/phases/${phaseId}/certifications`, data).then(r => r.data.certification),
  deleteCertification: (id: number) => api.delete(`/phases/certifications/${id}`),
  addYoutube: (phaseId: number, data: Partial<YoutubeChannel>) =>
    api.post<{ youtube: YoutubeChannel }>(`/phases/${phaseId}/youtube`, data).then(r => r.data.youtube),
  deleteYoutube: (id: number) => api.delete(`/phases/youtube/${id}`),
  addLab: (phaseId: number, data: Partial<Lab>) =>
    api.post<{ lab: Lab }>(`/phases/${phaseId}/labs`, data).then(r => r.data.lab),
  deleteLab: (id: number) => api.delete(`/phases/labs/${id}`),
}

// --- Projects ---
export const projectsApi = {
  get: (id: number) => api.get<{ project: Project }>(`/projects/${id}`).then(r => r.data.project),
  create: (data: Partial<Project> & { phase_id: number }) => api.post<{ project: Project }>('/projects', data).then(r => r.data.project),
  update: (id: number, data: Partial<Project>) => api.patch<{ project: Project }>(`/projects/${id}`, data).then(r => r.data.project),
  delete: (id: number) => api.delete(`/projects/${id}`),
  markStarted: (id: number) => api.post(`/projects/${id}/started`),
  uploadPdf: (id: number, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post<{ pdf_cahier_url: string }>(`/projects/${id}/upload-pdf`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
  },
  uploadZip: (id: number, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post<{ zip_starter_url: string }>(`/projects/${id}/upload-zip`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
  },
  uploadVideo: (id: number, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post<{ video_demo_url: string }>(`/projects/${id}/upload-video`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
  },
  uploadCover: (id: number, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post<{ cover_image_url: string }>(`/projects/${id}/upload-cover`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
  },
  uploadScreenshot: (id: number, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post<{ screenshots: string[] }>(`/projects/${id}/upload-screenshot`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.screenshots)
  },
  deleteScreenshot: (id: number, url: string) =>
    api.delete<{ screenshots: string[] }>(`/projects/${id}/screenshot`, { data: { url } }).then(r => r.data.screenshots),
  // Specs PDF
  uploadSpecsPdf: (id: number, file: File) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post<{ project: Project }>(`/projects/${id}/specs-pdf`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.project)
  },
  deleteSpecsPdf: (id: number) => api.delete(`/projects/${id}/specs-pdf`),
  // Explanation pages
  listPages: (projectId: number) => api.get<{ pages: ExplanationPage[] }>(`/projects/${projectId}/pages`).then(r => r.data.pages),
  getPage: (projectId: number, slug: string) => api.get<{ page: ExplanationPage }>(`/projects/${projectId}/pages/${slug}`).then(r => r.data.page),
  createPage: (projectId: number, data: Partial<ExplanationPage>) =>
    api.post<{ page: ExplanationPage }>(`/projects/${projectId}/pages`, data).then(r => r.data.page),
  updatePage: (projectId: number, pageId: number, data: Partial<ExplanationPage>) =>
    api.patch<{ page: ExplanationPage }>(`/projects/${projectId}/pages/${pageId}`, data).then(r => r.data.page),
  deletePage: (projectId: number, pageId: number) => api.delete(`/projects/${projectId}/pages/${pageId}`),
}

// --- Offers ---
export const offersApi = {
  list: (params?: {
    page?: number
    per_page?: number
    type?: string
    domain_id?: number
    country?: string
    city?: string
    q?: string
    sort?: 'recent' | 'old' | 'apps'
  }) => api.get<OfferListResponse>('/offers', { params }).then(r => r.data),
  // Backward-compat : retourne juste le tableau
  listArray: (params?: { type?: string; domain_id?: number }) =>
    api.get<OfferListResponse>('/offers', { params: { ...params, per_page: 100 } }).then(r => r.data.offers),
  get: (id: number) => api.get<{ offer: Offer }>(`/offers/${id}`).then(r => r.data.offer),
  markApplied: (id: number) => api.post(`/offers/${id}/applied`),
  create: (data: Partial<Offer>) => api.post<{ offer: Offer }>('/offers', data).then(r => r.data.offer),
  update: (id: number, data: Partial<Offer>) => api.patch<{ offer: Offer }>(`/offers/${id}`, data).then(r => r.data.offer),
  delete: (id: number) => api.delete(`/offers/${id}`),
  // Admin pagination
  adminList: (params?: { page?: number; per_page?: number; status?: 'pending' | 'published' | 'all' }) =>
    api.get<OfferListResponse>('/offers/admin/list', { params }).then(r => r.data),
  // Companies autocomplete
  searchCompanies: (q?: string) =>
    api.get<{ companies: CompanyBrief[] }>('/offers/companies', { params: { q } }).then(r => r.data.companies),
}

// --- CV ---
export const cvApi = {
  upload: (file: File, description?: string) => {
    const fd = new FormData()
    fd.append('file', file)
    if (description) fd.append('description', description)
    return api.post<{ cv: UserCV }>('/cv/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.cv)
  },
  mine: () => api.get<{ cvs: UserCV[] }>('/cv/mine').then(r => r.data.cvs),
  toReview: () => api.get<{ cvs: UserCV[] }>('/cv/to-review').then(r => r.data.cvs),
  toReviewPaginated: (params?: { page?: number; per_page?: number }) =>
    api.get<{ cvs: UserCV[]; total: number; page: number; pages: number; per_page: number }>('/cv/to-review', { params })
      .then(r => r.data),
  feedback: (id: number, feedback_text: string) =>
    api.post<{ cv: UserCV }>(`/cv/${id}/feedback`, { feedback_text }).then(r => r.data.cv),
  examples: () => api.get<{ examples: any[] }>('/cv/examples').then(r => r.data.examples),
}

// --- Reports (rapports PFE / stage / projet) ---
export const reportsApi = {
  upload: (file: File, description?: string, report_type?: UserReport['report_type']) => {
    const fd = new FormData()
    fd.append('file', file)
    if (description) fd.append('description', description)
    if (report_type) fd.append('report_type', report_type)
    return api.post<{ report: UserReport }>('/reports/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.report)
  },
  mine: () => api.get<{ reports: UserReport[] }>('/reports/mine').then(r => r.data.reports),
  toReview: () => api.get<{ reports: UserReport[] }>('/reports/to-review').then(r => r.data.reports),
  toReviewPaginated: (params?: { page?: number; per_page?: number }) =>
    api.get<{ reports: UserReport[]; total: number; page: number; pages: number; per_page: number }>('/reports/to-review', { params })
      .then(r => r.data),
  feedback: (id: number, feedback_text: string) =>
    api.post<{ report: UserReport }>(`/reports/${id}/feedback`, { feedback_text }).then(r => r.data.report),
}

// --- Admin ---
export const adminApi = {
  stats: () => api.get('/admin/stats').then(r => r.data),
  users: (params?: { role?: string; domain_id?: number; status?: string; q?: string; page?: number; per_page?: number }) =>
    api.get<{ users: User[] }>('/admin/users', { params }).then(r => r.data.users),
  usersPaginated: (params?: { role?: string; domain_id?: number; status?: string; q?: string; page?: number; per_page?: number }) =>
    api.get<{ users: User[]; total: number; page: number; pages: number; per_page: number }>('/admin/users', { params })
      .then(r => r.data),
  createUser: (data: any) => api.post<{ user: User }>('/admin/users', data).then(r => r.data.user),
  updateUser: (id: number, data: any) => api.patch<{ user: User }>(`/admin/users/${id}`, data).then(r => r.data.user),
  activateSubscription: (id: number, days = 30) => api.post(`/admin/users/${id}/activate`, { days }),
  deleteUser: (id: number) => api.delete(`/admin/users/${id}`),
  listReviews: (params?: { status?: 'pending' | 'published'; page?: number; per_page?: number }) =>
    api.get<{ reviews: Review[] }>('/admin/reviews', { params }).then(r => r.data.reviews),
  listReviewsPaginated: (params?: { status?: 'pending' | 'published'; page?: number; per_page?: number }) =>
    api.get<{ reviews: Review[]; total: number; page: number; pages: number; per_page: number }>('/admin/reviews', { params })
      .then(r => r.data),
  updateReview: (id: number, data: Partial<Review>) =>
    api.patch<{ review: Review }>(`/admin/reviews/${id}`, data).then(r => r.data.review),
  deleteReview: (id: number) => api.delete(`/admin/reviews/${id}`),
}

// --- Guides (Prompts IA / Rapports / CV) ---
export const guidesApi = {
  list: (category?: GuideCategory) =>
    api.get<{ guides: Guide[] }>('/guides', { params: category ? { category } : {} }).then(r => r.data.guides),
  get: (slug: string) =>
    api.get<{ guide: Guide }>(`/guides/${slug}`).then(r => r.data.guide),
  create: (data: Partial<Guide>) =>
    api.post<{ guide: Guide }>('/guides', data).then(r => r.data.guide),
  update: (id: number, data: Partial<Guide>) =>
    api.patch<{ guide: Guide }>(`/guides/${id}`, data).then(r => r.data.guide),
  delete: (id: number) => api.delete(`/guides/${id}`),
}

// --- Public ---
export const publicApi = {
  community: () => api.get('/public/community').then(r => r.data.community),
  supervisors: () => api.get('/public/supervisors').then(r => r.data.supervisors),
  reviews: () => api.get<{ reviews: Review[] }>('/public/reviews').then(r => r.data.reviews),
  reviewsPaginated: (params?: { page?: number; per_page?: number }) =>
    api.get<{ reviews: Review[]; total: number; page: number; pages: number }>('/public/reviews', { params })
      .then(r => r.data),
  submitReview: (data: { author_name: string; author_title?: string; content: string; rating?: number }) =>
    api.post<{ ok: boolean; message: string }>('/public/reviews', data).then(r => r.data),
  submitOffer: (data: {
    title: string
    type: string
    company: string
    country: string
    location?: string
    duration?: string
    remuneration?: string
    description?: string
    profile_required?: string
    tags?: string[]
    contact_email: string
    contact_name?: string
    contact_title?: string
    domain_id?: number
    company_website?: string
    company_description?: string
  }) => api.post<{ ok: boolean; message: string; offer_id: number }>('/public/offers/submit', data).then(r => r.data),
}
