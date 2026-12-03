import { resolveMediaUrl } from '@/core/api/cmsApi';
import type { BlogComment, BlogPost, LandingSnapshot } from '@/core/model/types';

export type LandingSectionFocus = 'hero' | 'skills' | 'projects' | 'events' | 'certs' | 'full';
export type BlogSectionFocus = 'posts' | 'comments' | 'full';

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDate(iso: string): string {
  if (!iso) return '';
  const p = iso.split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
}

function previewImg(url: string): string {
  if (!url) return `${window.location.origin}/harumi-sites/imagenes/perfil.jpeg`;
  if (url.startsWith('/site/imagenes/')) {
    return `${window.location.origin}/harumi-sites/imagenes/${url.replace('/site/imagenes/', '')}`;
  }
  return resolveMediaUrl(url);
}

const BLOG_INLINE_CSS = `
  body { padding-top: 76px; background-color: #fcf4f6; }
  .dashboard-blog { max-width: 1120px; margin: 16px auto; padding: 0 18px; display: flex; flex-direction: column; gap: 22px; }
  .fila-superior { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 18px; align-items: stretch; }
  .caja-dashboard { background: #ffffff; border-radius: 20px; padding: 18px; border: 2px solid #ffd1dc; box-shadow: 0 8px 20px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 11px; }
  .titulo-caja { font-size: 0.96rem; color: #b56576; font-weight: bold; border-bottom: 2px solid #f8bbd0; padding-bottom: 5px; }
  .perfil-mini-info { display: flex; align-items: center; gap: 10px; background: #fdf2f4; padding: 8px; border-radius: 12px; }
  .perfil-mini-info img { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; }
  .projekt-carrusel-box { position: relative; background: #fdf2f4; border-radius: 12px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px dashed #f8bbd0; flex-grow: 1; min-height: 168px; }
  .projekt-carrusel-box img { width: 100%; height: 168px; object-fit: cover; border-radius: 10px; }
  .comentario-caja-reaccion { background: #fcf4f6; padding: 10px; border-radius: 10px; border-left: 3px solid #b56576; font-size: 0.84rem; color: #444; }
  .fila-inferior-posts { background: #ffffff; border-radius: 20px; padding: 18px; border: 2px solid #ffd1dc; box-shadow: 0 8px 20px rgba(0,0,0,0.03); }
  .posts-grid-horizontal { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 14px; margin-top: 10px; }
  .post-card-mini { background: #fdf2f4; border: 1px solid #f8bbd0; border-radius: 12px; padding: 10px; text-align: center; }
  .post-card-mini.highlight-preview { outline: 2px solid #b56576; background: #fff4f7; }
  .post-card-mini img { width: 100%; height: 96px; object-fit: cover; border-radius: 8px; margin-bottom: 8px; }
  .post-card-mini span { font-size: 0.82rem; color: #555; font-weight: 600; display: block; }
  .post-card-fecha { font-size: 0.7rem; color: #b56576; margin: 3px 0 5px; }
  .post-card-texto { font-size: 0.76rem; color: #666; text-align: left; display: -webkit-box; -webkit-line-clamp: 4; line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
  @media (max-width: 820px) { .fila-superior { grid-template-columns: 1fr; } }
`;

export function buildLandingPreviewHtml(
  snapshot: LandingSnapshot,
  focus: LandingSectionFocus,
  onlySection: boolean,
): string {
  const { profile, skills, projects, events, certifications } = snapshot;
  const cssUrl = `${window.location.origin}/harumi-sites/styles.css`;

  const visibleSkills = skills.filter((s) => s.is_visible);
  const visibleProjects = projects.filter((p) => p.is_visible);
  const visibleEvents = events.filter((e) => e.is_visible);
  const visibleCerts = certifications.filter((c) => c.is_visible);

  const headerHtml = `
    <header style="position:${onlySection ? 'static' : 'sticky'}; top:0;">
      <nav class="nav-container">
        <a href="#sobre-mi" class="logo">${esc(profile.logo_primary)}<span>${esc(profile.logo_accent)}</span></a>
        <ul class="nav-links">
          <li><a href="#sobre-mi">Sobre mí</a></li>
          <li><a href="#lenguajes">Lenguajes</a></li>
          <li><a href="#proyectos">Proyectos</a></li>
          <li><a href="#eventos">Eventos</a></li>
          <li><a href="#certificaciones">Certificaciones</a></li>
          <li><a href="#blog">Blog</a></li>
        </ul>
      </nav>
    </header>`;

  const heroHtml = `
    <section id="sobre-mi" style="${onlySection ? 'padding-top:2.2rem;' : ''}">
      <div class="sobre-mi-container" style="${onlySection ? 'padding-top:1rem;' : ''}">
        <div class="sobre-mi-texto">
          <p class="hero-sub">${esc(profile.hero_greeting)} <span class="nombre-cursiva">${esc(profile.hero_name)}</span></p>
          <h1 class="hero-titulo">${esc(profile.hero_title)}</h1>
          <p class="hero-descripcion">${esc(profile.hero_description)}</p>
          <div><a href="${esc(profile.cta_href)}" class="btn-cta" onclick="return false;">${esc(profile.cta_text)}</a></div>
        </div>
        <div class="sobre-mi-foto-wrapper">
          <div class="sobre-mi-foto-marco">
            <img class="perfil-img" src="${esc(previewImg(profile.profile_image))}" alt="${esc(profile.hero_name)}" />
          </div>
        </div>
      </div>
    </section>`;

  const skillsHtml = `
    <section id="lenguajes" style="${onlySection ? 'padding-top:2rem;' : ''}">
      <h2 class="titulo-seccion">Lenguajes de Programación</h2>
      <div class="skills-grid">
        ${
          visibleSkills.length
            ? visibleSkills
                .map(
                  (s) => `
          <div class="skill-card">
            <img src="${esc(s.icon_url)}" alt="${esc(s.name)}" width="40" height="40" />
            <p>${esc(s.name)}</p>
          </div>`,
                )
                .join('')
            : '<p>Sin lenguajes visibles todavía.</p>'
        }
      </div>
    </section>`;

  const projectsHtml = `
    <section id="proyectos" style="${onlySection ? 'padding-top:2rem;' : ''}">
      <h2 class="titulo-seccion">Mis Proyectos</h2>
      <div class="proyectos-grid">
        ${
          visibleProjects.length
            ? visibleProjects
                .map(
                  (pr) => `
          <div class="proyecto-card">
            <div class="proyecto-info">
              <h3 class="proyecto-titulo">${esc(pr.title)}</h3>
              <p class="proyecto-desc">${esc(pr.description)}</p>
              <ul class="proyecto-tech">
                ${(pr.technologies || []).map((t) => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>
          </div>`,
                )
                .join('')
            : '<p>Sin proyectos visibles todavía.</p>'
        }
      </div>
    </section>`;

  const eventsHtml = `
    <section id="eventos" style="${onlySection ? 'padding-top:2rem;' : ''}">
      <h2 class="titulo-seccion">Eventos</h2>
      <div class="eventos-grid">
        ${
          visibleEvents.length
            ? visibleEvents
                .map(
                  (ev) => `
          <div class="evento-card">
            <div class="evento-contenedor-img">
              <img class="evento-img" src="${esc(previewImg(ev.image_url))}" alt="${esc(ev.title)}" />
            </div>
            <div class="evento-info">
              <span class="evento-tag">${esc(ev.tag)}</span>
              <h3 class="evento-titulo">${esc(ev.title)}</h3>
              <p class="evento-desc">${esc(ev.description)}</p>
            </div>
          </div>`,
                )
                .join('')
            : '<p>Sin eventos visibles todavía.</p>'
        }
      </div>
    </section>`;

  const certsHtml = `
    <section id="certificaciones" style="${onlySection ? 'padding-top:2rem;' : ''}">
      <h2 class="titulo-seccion">Certificaciones y Cursos</h2>
      <div class="cert-lista">
        ${
          visibleCerts.length
            ? visibleCerts
                .map(
                  (c) => `
          <div class="cert-item">
            <div class="cert-info">
              <h3>${esc(c.title)}</h3>
              <p>${esc(c.issuer)}</p>
            </div>
            <div class="cert-fecha">${esc(c.year)}</div>
          </div>`,
                )
                .join('')
            : '<p>Sin certificaciones visibles todavía.</p>'
        }
      </div>
    </section>`;

  const footerHtml = `<footer><p>${esc(profile.footer_text)}</p></footer>`;

  let bodyContent = '';
  if (onlySection && focus !== 'full') {
    const map: Record<Exclude<LandingSectionFocus, 'full'>, string> = {
      hero: `${headerHtml}${heroHtml}${footerHtml}`,
      skills: skillsHtml,
      projects: projectsHtml,
      events: eventsHtml,
      certs: certsHtml,
    };
    bodyContent = map[focus];
  } else {
    bodyContent = `${headerHtml}${heroHtml}${skillsHtml}${projectsHtml}${eventsHtml}${certsHtml}${footerHtml}`;
  }

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="${cssUrl}" />
  <style>
    :root {
      --acento: ${esc(profile.accent_color || '#FFB6C1')};
      --titulo-lila: ${esc(profile.title_lilac_color || '#9D8BB0')};
    }
    body { min-height: 100vh; }
  </style>
</head>
<body>${bodyContent}</body>
</html>`;
}

export function buildBlogPreviewHtml(
  snapshot: LandingSnapshot,
  posts: BlogPost[],
  comments: BlogComment[],
  focus: BlogSectionFocus,
  onlySection: boolean,
  activeDraftPost?: { titulo: string; contenido: string; imagen: string; categoria: string; fecha: string; destacado: boolean } | null,
): string {
  const { profile } = snapshot;
  const cssUrl = `${window.location.origin}/harumi-sites/styles.css`;

  const displayPosts = activeDraftPost
    ? [
        {
          id: '__draft_preview__',
          titulo: activeDraftPost.titulo || 'Título de tu publicación',
          contenido: activeDraftPost.contenido || 'Escribe el contenido para verlo aquí con el estilo real de tu blog...',
          imagen: activeDraftPost.imagen || '/site/imagenes/perfil.jpeg',
          categoria: activeDraftPost.categoria || 'General',
          fecha: activeDraftPost.fecha || new Date().toISOString().slice(0, 10),
          destacado: activeDraftPost.destacado,
          status: 'PUBLICADO' as const,
        },
        ...posts.filter((p) => p.status === 'PUBLICADO'),
      ]
    : posts.filter((p) => p.status === 'PUBLICADO');

  const featured = displayPosts.filter((p) => p.destacado);
  const heroFeatured = featured[0] || displayPosts[0];
  const approvedComments = comments.filter((c) => c.approved);

  const headerHtml = `
    <header style="position:fixed; top:0;">
      <nav class="nav-container">
        <a href="#" class="logo" onclick="return false;">${esc(profile.logo_primary)}<span>${esc(profile.logo_accent)}</span></a>
        <ul class="nav-links">
          <li><a href="#" onclick="return false;">Inicio</a></li>
          <li><a href="#" onclick="return false;">Blog</a></li>
        </ul>
      </nav>
    </header>`;

  const commentsBox = `
    <div class="caja-dashboard">
      <div class="titulo-caja">Comentarios (Reacciones · ${approvedComments.length})</div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${
          approvedComments.length
            ? approvedComments
                .map(
                  (c) => `
          <div class="comentario-caja-reaccion">
            <p><strong>${esc(c.autor)}:</strong> "${esc(c.texto)}"</p>
          </div>`,
                )
                .join('')
            : '<p style="font-size:0.84rem;color:#777;">No hay comentarios aprobados visibles.</p>'
        }
      </div>
    </div>`;

  const postsSection = `
    <div class="fila-inferior-posts">
      <div class="titulo-caja">Publicaciones y Trabajos (${displayPosts.length})</div>
      <div class="posts-grid-horizontal">
        ${displayPosts
          .map(
            (post) => `
          <article class="post-card-mini ${post.id === '__draft_preview__' ? 'highlight-preview' : ''}">
            <img src="${esc(previewImg(post.imagen))}" alt="${esc(post.titulo)}" />
            <span>${esc(post.titulo)}</span>
            <p class="post-card-fecha">${fmtDate(post.fecha)} · ${esc(post.categoria)}</p>
            <p class="post-card-texto">${esc(post.contenido)}</p>
          </article>`,
          )
          .join('')}
      </div>
    </div>`;

  const topRow = `
    <div class="fila-superior">
      <div class="caja-dashboard">
        <div class="titulo-caja">Perfil Editorial</div>
        <div class="perfil-mini-info">
          <img src="${esc(previewImg(profile.profile_image))}" alt="${esc(profile.blog_author_name)}" />
          <div>
            <strong style="font-size:0.86rem;color:#885A5C;">${esc(profile.blog_author_name)}</strong>
            <p style="font-size:0.72rem;color:#777;">${esc(profile.blog_author_role)}</p>
          </div>
        </div>
        <p style="font-size:0.8rem;color:#666;">Vista previa real con tu hoja de estilos coquette en rosa y lila.</p>
      </div>
      <div class="caja-dashboard">
        <div class="titulo-caja">Projekt (Destacados: ${featured.length})</div>
        ${
          heroFeatured
            ? `<div class="projekt-carrusel-box"><img src="${esc(previewImg(heroFeatured.imagen))}" alt="${esc(heroFeatured.titulo)}" /></div>
               <p style="font-size:0.82rem;color:#666;text-align:center;font-weight:600;">${esc(heroFeatured.titulo)}</p>`
            : '<p style="font-size:0.82rem;color:#777;">Marca una publicación como destacada para mostrarla aquí.</p>'
        }
      </div>
      ${commentsBox}
    </div>`;

  let body = '';
  if (onlySection && focus === 'comments') {
    body = `<div class="dashboard-blog" style="max-width:560px; margin-top:8px;">${commentsBox}</div>`;
  } else if (onlySection && focus === 'posts') {
    body = `<div class="dashboard-blog" style="margin-top:8px;">
      <div class="caja-dashboard" style="max-width:460px;">
        <div class="titulo-caja">Carrusel "Projekt" (Destacados)</div>
        ${
          heroFeatured
            ? `<div class="projekt-carrusel-box"><img src="${esc(previewImg(heroFeatured.imagen))}" alt="${esc(heroFeatured.titulo)}" /></div>
               <p style="font-size:0.82rem;color:#666;text-align:center;font-weight:600;">${esc(heroFeatured.titulo)}</p>`
            : ''
        }
      </div>
      ${postsSection}
    </div>`;
  } else {
    body = `${headerHtml}<div class="dashboard-blog">${topRow}${postsSection}</div><footer><p>${esc(profile.footer_text)}</p></footer>`;
  }

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="${cssUrl}" />
  <style>
    :root {
      --acento: ${esc(profile.accent_color || '#FFB6C1')};
      --titulo-lila: ${esc(profile.title_lilac_color || '#9D8BB0')};
    }
    ${BLOG_INLINE_CSS}
    ${onlySection ? 'body { padding-top: 12px; }' : ''}
  </style>
</head>
<body>${body}</body>
</html>`;
}
