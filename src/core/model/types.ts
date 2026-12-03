export type NavModuleId =
  | 'dashboard'
  | 'landing-hero'
  | 'landing-skills'
  | 'landing-projects'
  | 'landing-events'
  | 'landing-certs'
  | 'blog-posts'
  | 'blog-comments'
  | 'cms-core'
  | 'tools-media';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  avatar_url: string;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: UserProfile;
}

export interface LandingProfile {
  id: number;
  logo_primary: string;
  logo_accent: string;
  hero_greeting: string;
  hero_name: string;
  hero_title: string;
  hero_description: string;
  cta_text: string;
  cta_href: string;
  profile_image: string;
  blog_author_name: string;
  blog_author_role: string;
  footer_text: string;
  seo_title: string;
  seo_description: string;
  accent_color: string;
  title_lilac_color: string;
  updated_at?: string;
}

export interface LandingSkill {
  id: string;
  name: string;
  icon_url: string;
  category: string;
  order_index: number;
  is_visible: boolean;
}

export interface LandingProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  repo_url?: string | null;
  demo_url?: string | null;
  order_index: number;
  is_visible: boolean;
}

export interface LandingEvent {
  id: string;
  tag: string;
  title: string;
  description: string;
  image_url: string;
  event_date?: string | null;
  order_index: number;
  is_visible: boolean;
}

export interface LandingCertification {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credential_url?: string | null;
  order_index: number;
  is_visible: boolean;
}

export interface LandingSnapshot {
  profile: LandingProfile;
  skills: LandingSkill[];
  projects: LandingProject[];
  events: LandingEvent[];
  certifications: LandingCertification[];
}

export type PostStatus = 'BORRADOR' | 'EN_REVISION' | 'PUBLICADO' | 'ARCHIVADO';

export interface BlogPost {
  id: string;
  legacy_id: number;
  slug: string;
  titulo: string;
  contenido: string;
  imagen: string;
  categoria: string;
  tags: string[];
  fecha: string;
  destacado: boolean;
  status: PostStatus;
  document_id?: string | null;
  views_count: number;
  created_at: string;
  updated_at: string;
}

export interface BlogComment {
  id: string;
  legacy_id: number;
  post_id?: string | null;
  autor: string;
  texto: string;
  fecha: string;
  approved: boolean;
  created_at: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  alt_text: string;
  mime_type: string;
  size_bytes: number;
  source: 'gallery' | 'upload' | string;
  created_at: string;
}

export interface MetadataRule {
  field_key: string;
  expected_type: 'STRING' | 'INT' | 'BOOL' | 'URL' | 'LIST';
  is_required: boolean;
}

export interface CmsTemplate {
  template_id: string;
  name: string;
  target_type: 'LANDING_CV' | 'DEV_BLOG';
  is_default: boolean;
  allow_published_edit: boolean;
  metadata_contract: MetadataRule[];
  layout_structure: Record<string, unknown>;
  created_at: string;
}

export interface ReviewFinding {
  severity: 'info' | 'warning' | 'error';
  field: string;
  issue: string;
  suggestion: string;
}

export interface ReviewReport {
  report_id: string;
  findings: ReviewFinding[];
  score: number;
  audited_at: string;
}

export interface CmsDocument {
  document_id: string;
  slug: string;
  title: string;
  content_type: 'LANDING_CV' | 'DEV_BLOG';
  status: PostStatus;
  template_id: string;
  frozen_template?: Record<string, unknown> | null;
  metadata_values: Record<string, unknown>;
  canvas_blocks: Array<{
    block_id: string;
    block_type: string;
    order_index: number;
    content_payload: Record<string, unknown>;
  }>;
  latest_review?: ReviewReport | null;
  version: number;
  updated_at: string;
  published_at?: string | null;
}

export interface SiteMetricSummary {
  site_slug: string;
  site_name: string;
  views_total: number;
  unique_visitors: number;
  avg_dwell_time_sec: number;
  bounce_rate_pct: number;
  conversion_rate_pct: number;
  share_pct: number;
}

export interface MetricsSummary {
  period_days: number;
  total_views: number;
  unique_visitors: number;
  avg_dwell_time_sec: number;
  bounce_rate_pct: number;
  published_posts: number;
  draft_posts: number;
  pending_comments: number;
  landing_items_count: number;
  sites: SiteMetricSummary[];
  daily_series: Array<{ date: string; landing_views: number; blog_views: number; total_views: number }>;
  top_content: Array<{ id: string; title: string; site_slug: string; category: string; views: number; featured: boolean; status: string }>;
  top_referrers: Array<{ source: string; visits: number }>;
  content_health: Array<{ code: string; label: string; status: 'ok' | 'warning'; detail: string }>;
}

export interface AuditLogItem {
  id: string;
  actor: string;
  action: string;
  entity_type: string;
  entity_id: string;
  detail: string;
  created_at: string;
}

export interface ToastItem {
  id: string;
  tone: 'success' | 'error' | 'info';
  message: string;
}
