import type {
  AuditLogItem,
  AuthSession,
  BlogComment,
  BlogPost,
  CmsDocument,
  CmsTemplate,
  LandingCertification,
  LandingEvent,
  LandingProfile,
  LandingProject,
  LandingSkill,
  LandingSnapshot,
  MediaAsset,
  MetricsSummary,
  ReviewReport,
  UserProfile,
} from '@/core/model/types';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

const TOKEN_KEY = 'harumi_cms_session_v1';

export function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  localStorage.setItem(TOKEN_KEY, JSON.stringify(session));
}

export function resolveMediaUrl(url: string): string {
  if (!url) return `${API_BASE_URL}/site/imagenes/perfil.jpeg`;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  if (url.startsWith('/site/') || url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
  if (url.startsWith('imagenes/') || url.startsWith('./imagenes/')) {
    return `${API_BASE_URL}/site/${url.replace(/^\.\//, '')}`;
  }
  return url;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = loadStoredSession();
  const headers = new Headers(init.headers || {});
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.access_token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${session.access_token}`);
  }
  if (init.method === 'POST' && !headers.has('Idempotency-Key')) {
    headers.set('Idempotency-Key', crypto.randomUUID ? crypto.randomUUID() : `idem-${Date.now()}-${Math.random()}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (res.status === 204) return undefined as T;

  if (!res.ok) {
    let msg = `Error HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      msg = errBody.detail || errBody.title || errBody.error || msg;
    } catch {
      /* ignore parse error */
    }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

export const cmsApi = {
  // Auth
  login: (email: string, password: string) =>
    request<AuthSession>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<UserProfile>('/api/v1/auth/me'),

  // Metrics API (2nd logical API)
  getMetricsSummary: (days = 14) => request<MetricsSummary>(`/api/v1/metrics/summary?days=${days}`),

  // Landing
  getLanding: () => request<LandingSnapshot>('/api/v1/landing'),
  updateProfile: (payload: Omit<LandingProfile, 'id' | 'updated_at'>) =>
    request<LandingProfile>('/api/v1/landing/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  createSkill: (payload: Omit<LandingSkill, 'id'>) =>
    request<LandingSkill>('/api/v1/landing/skills', { method: 'POST', body: JSON.stringify(payload) }),
  updateSkill: (id: string, payload: Omit<LandingSkill, 'id'>) =>
    request<LandingSkill>(`/api/v1/landing/skills/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSkill: (id: string) => request<void>(`/api/v1/landing/skills/${id}`, { method: 'DELETE' }),

  createProject: (payload: Omit<LandingProject, 'id'>) =>
    request<LandingProject>('/api/v1/landing/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id: string, payload: Omit<LandingProject, 'id'>) =>
    request<LandingProject>(`/api/v1/landing/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProject: (id: string) => request<void>(`/api/v1/landing/projects/${id}`, { method: 'DELETE' }),

  createEvent: (payload: Omit<LandingEvent, 'id'>) =>
    request<LandingEvent>('/api/v1/landing/events', { method: 'POST', body: JSON.stringify(payload) }),
  updateEvent: (id: string, payload: Omit<LandingEvent, 'id'>) =>
    request<LandingEvent>(`/api/v1/landing/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEvent: (id: string) => request<void>(`/api/v1/landing/events/${id}`, { method: 'DELETE' }),

  createCertification: (payload: Omit<LandingCertification, 'id'>) =>
    request<LandingCertification>('/api/v1/landing/certifications', { method: 'POST', body: JSON.stringify(payload) }),
  updateCertification: (id: string, payload: Omit<LandingCertification, 'id'>) =>
    request<LandingCertification>(`/api/v1/landing/certifications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCertification: (id: string) => request<void>(`/api/v1/landing/certifications/${id}`, { method: 'DELETE' }),

  // Blog
  listPosts: (params?: { status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status && params.status !== 'ALL') qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<BlogPost[]>(`/api/v1/blog/posts${suffix}`);
  },
  createPost: (payload: {
    titulo: string;
    contenido: string;
    imagen: string;
    categoria: string;
    tags: string[];
    fecha?: string;
    destacado: boolean;
    status: string;
  }) => request<BlogPost>('/api/v1/blog/posts', { method: 'POST', body: JSON.stringify(payload) }),
  updatePost: (id: string, payload: Partial<BlogPost>) =>
    request<BlogPost>(`/api/v1/blog/posts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePost: (id: string) => request<void>(`/api/v1/blog/posts/${id}`, { method: 'DELETE' }),
  auditPostPreview: (payload: { titulo: string; contenido: string; imagen: string; categoria: string; tags: string[]; destacado: boolean; status: string }) =>
    request<ReviewReport>('/api/v1/blog/posts/audit-preview', { method: 'POST', body: JSON.stringify(payload) }),

  listComments: () => request<BlogComment[]>('/api/v1/blog/comments'),
  moderateComment: (id: string, approved: boolean) =>
    request<BlogComment>(`/api/v1/blog/comments/${id}`, { method: 'PATCH', body: JSON.stringify({ approved }) }),
  deleteComment: (id: string) => request<void>(`/api/v1/blog/comments/${id}`, { method: 'DELETE' }),

  // Media
  listMedia: () => request<MediaAsset[]>('/api/v1/media'),
  uploadMedia: (file: File, altText: string) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('alt_text', altText);
    return request<MediaAsset>('/api/v1/media', { method: 'POST', body: fd });
  },
  deleteMedia: (id: string) => request<void>(`/api/v1/media/${id}`, { method: 'DELETE' }),

  // CMS Core (Templates & Documents)
  listTemplates: () => request<{ items: CmsTemplate[] }>('/api/v1/templates'),
  createTemplate: (payload: Omit<CmsTemplate, 'template_id' | 'created_at'>) =>
    request<CmsTemplate>('/api/v1/templates', { method: 'POST', body: JSON.stringify(payload) }),
  deleteTemplate: (id: string) => request<unknown>(`/api/v1/templates/${id}`, { method: 'DELETE' }),

  listDocuments: () => request<{ items: CmsDocument[]; total: number }>('/api/v1/documents'),
  submitDocumentReview: (id: string) => request<CmsDocument>(`/api/v1/documents/${id}/submit-review`, { method: 'POST' }),
  publishDocument: (id: string) =>
    request<CmsDocument>(`/api/v1/documents/${id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ override_review_warnings: true }),
    }),
  archiveDocument: (id: string) => request<CmsDocument>(`/api/v1/documents/${id}/archive`, { method: 'POST' }),
  deleteDocument: (id: string) => request<void>(`/api/v1/documents/${id}`, { method: 'DELETE' }),

  // Tools
  exportBackup: () => request<Record<string, unknown>>('/api/v1/tools/backup'),
  getAuditLogs: (limit = 25) => request<AuditLogItem[]>(`/api/v1/tools/audit-logs?limit=${limit}`),
};
