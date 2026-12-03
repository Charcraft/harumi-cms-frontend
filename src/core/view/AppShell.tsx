import { useState, type ReactNode } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Code2,
  ExternalLink,
  FileCode2,
  FolderKanban,
  Image,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Sparkles,
  X,
} from 'lucide-react';
import { API_BASE_URL, resolveMediaUrl } from '@/core/api/cmsApi';
import type { NavModuleId, ToastItem, UserProfile } from '@/core/model/types';

interface AppShellProps {
  active: NavModuleId;
  onSelect: (id: NavModuleId) => void;
  user: UserProfile;
  onLogout: () => void;
  counts: {
    skills: number;
    projects: number;
    events: number;
    certs: number;
    posts: number;
    comments: number;
    media: number;
  };
  toasts: ToastItem[];
  children: ReactNode;
}

const VIEW_META: Record<NavModuleId, { title: string; subtitle: string }> = {
  dashboard: { title: 'Resumen y Estadísticas', subtitle: 'Visitas reales, salud editorial y actividad de Landing y Blog' },
  'landing-hero': { title: 'Landing · Portada y Hero', subtitle: 'Edita presentación, foto principal, colores coquette y pie de página' },
  'landing-skills': { title: 'Landing · Lenguajes', subtitle: 'Administra los lenguajes y tecnologías visibles en tu portafolio' },
  'landing-projects': { title: 'Landing · Proyectos', subtitle: 'Organiza los proyectos destacados y sus etiquetas tecnológicas' },
  'landing-events': { title: 'Landing · Eventos y Torneos', subtitle: 'Gestiona tu trayectoria de robótica, concursos y proyectos integradores' },
  'landing-certs': { title: 'Landing · Certificaciones', subtitle: 'Actualiza tus cursos, talleres y constancias profesionales' },
  'blog-posts': { title: 'Blog · Publicaciones', subtitle: 'Crea, audita y publica entradas; controla el carrusel Projekt' },
  'blog-comments': { title: 'Blog · Comentarios', subtitle: 'Modera, aprueba o elimina las reacciones de tus lectores' },
  'cms-core': { title: 'Plantillas y Flujo Editorial', subtitle: 'Contratos de metadatos, estados BORRADOR → PUBLICADO → ARCHIVADO y frozen_template' },
  'tools-media': { title: 'Medios y Herramientas', subtitle: 'Galería multimedia, vista previa SEO, respaldo JSON y documentación API' },
};

export function AppShell({ active, onSelect, user, onLogout, counts, toasts, children }: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const meta = VIEW_META[active];

  function go(id: NavModuleId) {
    onSelect(id);
    setDrawerOpen(false);
  }

  return (
    <div className="cms-shell">
      <aside className={`cms-sidebar ${drawerOpen ? 'open' : ''}`}>
        <div className="cms-brand">
          <div className="cms-brand-mark">H</div>
          <div>
            <div className="cms-brand-title">Harumi.Dev Studio</div>
            <div className="cms-brand-sub">CMS · Landing &amp; Blog</div>
          </div>
          <button
            type="button"
            className="btn btn-sm mobile-menu-btn"
            style={{ marginLeft: 'auto', padding: 6 }}
            onClick={() => setDrawerOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={16} />
          </button>
        </div>

        <nav aria-label="Navegación principal del CMS">
          <div className="nav-group">
            <div className="nav-group-label">General</div>
            <button type="button" className={`nav-btn ${active === 'dashboard' ? 'active' : ''}`} onClick={() => go('dashboard')}>
              <BarChart3 size={16} />
              <span>Resumen y Estadísticas</span>
            </button>
          </div>

          <div className="nav-group">
            <div className="nav-group-label">Landing Profesional</div>
            <button type="button" className={`nav-btn ${active === 'landing-hero' ? 'active' : ''}`} onClick={() => go('landing-hero')}>
              <Sparkles size={16} />
              <span>Portada y Hero</span>
            </button>
            <button type="button" className={`nav-btn ${active === 'landing-skills' ? 'active' : ''}`} onClick={() => go('landing-skills')}>
              <Code2 size={16} />
              <span>Lenguajes</span>
              <span className="nav-count">{counts.skills}</span>
            </button>
            <button type="button" className={`nav-btn ${active === 'landing-projects' ? 'active' : ''}`} onClick={() => go('landing-projects')}>
              <FolderKanban size={16} />
              <span>Proyectos</span>
              <span className="nav-count">{counts.projects}</span>
            </button>
            <button type="button" className={`nav-btn ${active === 'landing-events' ? 'active' : ''}`} onClick={() => go('landing-events')}>
              <Calendar size={16} />
              <span>Eventos</span>
              <span className="nav-count">{counts.events}</span>
            </button>
            <button type="button" className={`nav-btn ${active === 'landing-certs' ? 'active' : ''}`} onClick={() => go('landing-certs')}>
              <Award size={16} />
              <span>Certificaciones</span>
              <span className="nav-count">{counts.certs}</span>
            </button>
          </div>

          <div className="nav-group">
            <div className="nav-group-label">Blog Personal</div>
            <button type="button" className={`nav-btn ${active === 'blog-posts' ? 'active' : ''}`} onClick={() => go('blog-posts')}>
              <BookOpen size={16} />
              <span>Publicaciones</span>
              <span className="nav-count">{counts.posts}</span>
            </button>
            <button type="button" className={`nav-btn ${active === 'blog-comments' ? 'active' : ''}`} onClick={() => go('blog-comments')}>
              <MessageSquare size={16} />
              <span>Comentarios</span>
              <span className="nav-count">{counts.comments}</span>
            </button>
          </div>

          <div className="nav-group">
            <div className="nav-group-label">Sistema y Utilidades</div>
            <button type="button" className={`nav-btn ${active === 'cms-core' ? 'active' : ''}`} onClick={() => go('cms-core')}>
              <Layers size={16} />
              <span>Plantillas y Flujo</span>
            </button>
            <button type="button" className={`nav-btn ${active === 'tools-media' ? 'active' : ''}`} onClick={() => go('tools-media')}>
              <Image size={16} />
              <span>Medios y Herramientas</span>
              <span className="nav-count">{counts.media}</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <img className="user-avatar" src={resolveMediaUrl(user.avatar_url)} alt={user.full_name} />
            <div className="user-meta">
              <div className="user-name">{user.full_name}</div>
              <div className="user-role">{user.role} · {user.email}</div>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onLogout}>
            <LogOut size={14} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="cms-main">
        <header className="cms-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-sm mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={16} />
            </button>
            <div>
              <h1 className="topbar-title">{meta.title}</h1>
              <p className="topbar-sub">{meta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <a className="btn btn-sm" href={`${API_BASE_URL}/site/landing/`} target="_blank" rel="noreferrer">
              <ExternalLink size={13} />
              Landing en vivo
            </a>
            <a className="btn btn-sm" href={`${API_BASE_URL}/site/blog/`} target="_blank" rel="noreferrer">
              <ExternalLink size={13} />
              Blog en vivo
            </a>
            <a className="btn btn-sm btn-soft" href={`${API_BASE_URL}/docs`} target="_blank" rel="noreferrer">
              <FileCode2 size={13} />
              Swagger API
            </a>
          </div>
        </header>

        <main className="cms-content">{children}</main>
      </div>

      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.tone}`}>
              {t.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
