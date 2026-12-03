import { useMemo, useState } from 'react';
import { Pencil, Plus, Save, Search, ShieldCheck, Star, Trash2, X } from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '@/core/api/cmsApi';
import type { BlogComment, BlogPost, LandingSnapshot, MediaAsset, PostStatus, ReviewReport } from '@/core/model/types';
import { ImagePickerField } from '@/shared/components/ImagePickerField';
import { RealSitePreview } from '@/shared/components/RealSitePreview';
import { buildBlogPreviewHtml } from '@/shared/preview/renderSiteHtml';

interface BlogPostsViewProps {
  landing: LandingSnapshot;
  posts: BlogPost[];
  comments: BlogComment[];
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  onMediaUploaded: (asset: MediaAsset) => void;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function BlogPostsView({ landing, posts, comments, media, onRefresh, onMediaUploaded, onNotify }: BlogPostsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [imagen, setImagen] = useState('/site/imagenes/perfil.jpeg');
  const [categoria, setCategoria] = useState('Robótica');
  const [tagsText, setTagsText] = useState('');
  const [destacado, setDestacado] = useState(false);
  const [status, setStatus] = useState<PostStatus>('PUBLICADO');

  const [filterStatus, setFilterStatus] = useState<'ALL' | PostStatus>('ALL');
  const [search, setSearch] = useState('');
  const [auditReport, setAuditReport] = useState<ReviewReport | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (filterStatus !== 'ALL' && p.status !== filterStatus) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return p.titulo.toLowerCase().includes(q) || p.contenido.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q);
      }
      return true;
    });
  }, [posts, filterStatus, search]);

  const draftPreview = useMemo(() => {
    if (!titulo.trim() && !contenido.trim()) return null;
    return {
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      imagen,
      categoria,
      fecha: new Date().toISOString().slice(0, 10),
      destacado,
    };
  }, [titulo, contenido, imagen, categoria, destacado]);

  const postsForPreview = useMemo(
    () => (editingId ? posts.filter((p) => p.id !== editingId) : posts),
    [posts, editingId],
  );

  const sectionHtml = useMemo(
    () => buildBlogPreviewHtml(landing, postsForPreview, comments, 'posts', true, draftPreview),
    [landing, postsForPreview, comments, draftPreview],
  );
  const fullHtml = useMemo(
    () => buildBlogPreviewHtml(landing, postsForPreview, comments, 'full', false, draftPreview),
    [landing, postsForPreview, comments, draftPreview],
  );

  function startEdit(p: BlogPost) {
    setEditingId(p.id);
    setTitulo(p.titulo);
    setContenido(p.contenido);
    setImagen(p.imagen);
    setCategoria(p.categoria);
    setTagsText(p.tags.join(', '));
    setDestacado(p.destacado);
    setStatus(p.status);
    setAuditReport(null);
  }

  function resetForm() {
    setEditingId(null);
    setTitulo('');
    setContenido('');
    setImagen('/site/imagenes/perfil.jpeg');
    setCategoria('Robótica');
    setTagsText('');
    setDestacado(false);
    setStatus('PUBLICADO');
    setAuditReport(null);
  }

  async function runAudit() {
    if (!titulo.trim() || !contenido.trim()) {
      onNotify('info', 'Escribe título y contenido antes de auditar.');
      return;
    }
    try {
      const report = await cmsApi.auditPostPreview({
        titulo: titulo.trim(),
        contenido: contenido.trim(),
        imagen,
        categoria,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        destacado,
        status,
      });
      setAuditReport(report);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo auditar el borrador.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        titulo: titulo.trim(),
        contenido: contenido.trim(),
        imagen,
        categoria,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        destacado,
        status,
      };
      if (editingId) {
        await cmsApi.updatePost(editingId, payload);
        onNotify('success', `Publicación "${titulo}" actualizada en tu Blog.`);
      } else {
        await cmsApi.createPost(payload);
        onNotify('success', `Publicación "${titulo}" creada correctamente.`);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Error guardando la publicación.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p: BlogPost) {
    if (!confirm(`¿Eliminar la publicación "${p.titulo}"?`)) return;
    try {
      await cmsApi.deletePost(p.id);
      if (editingId === p.id) resetForm();
      onNotify('info', `Publicación eliminada.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo eliminar.');
    }
  }

  const wordCount = contenido.trim() ? contenido.trim().split(/\s+/).length : 0;

  return (
    <div className="split-workspace">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <form className="panel form-stack" onSubmit={handleSubmit}>
          <div className="panel-header" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="panel-title">{editingId ? 'Editar publicación' : 'Nueva publicación del Blog'}</h2>
              <p className="panel-desc">Previsualiza tu tarjeta y el carrusel Projekt con el diseño real de blog.html.</p>
            </div>
            {editingId && (
              <button type="button" className="btn btn-sm" onClick={resetForm}>
                <X size={14} /> Cancelar
              </button>
            )}
          </div>

          <div className="field">
            <label>Título de la publicación</label>
            <input className="input" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Cómo diseñé mi CMS en Aplicaciones Web" required />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Categoría</label>
              <select className="select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                <option value="Robótica">Robótica</option>
                <option value="Proyectos">Proyectos</option>
                <option value="Universidad">Universidad</option>
                <option value="Desarrollo Web">Desarrollo Web</option>
                <option value="General">General</option>
              </select>
            </div>
            <div className="field">
              <label>Estado editorial</label>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value as PostStatus)}>
                <option value="PUBLICADO">PUBLICADO (visible en el Blog)</option>
                <option value="BORRADOR">BORRADOR (oculto)</option>
                <option value="EN_REVISION">EN_REVISION</option>
                <option value="ARCHIVADO">ARCHIVADO</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Contenido</label>
            <textarea className="textarea" style={{ minHeight: 118 }} value={contenido} onChange={(e) => setContenido(e.target.value)} placeholder="Comparte detalles, resultados o aprendizajes..." required />
            <span className="field-hint tabular">{wordCount} palabras · lectura estimada {Math.max(1, Math.ceil(wordCount / 180))} min</span>
          </div>

          <div className="field">
            <label>Etiquetas (separadas por coma)</label>
            <input className="input" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="VEX, FastAPI, UPChiapas" />
          </div>

          <ImagePickerField
            label="Imagen de portada"
            value={imagen}
            media={media}
            onChange={setImagen}
            onMediaUploaded={onMediaUploaded}
          />

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={destacado} onChange={(e) => setDestacado(e.target.checked)} />
            Destacar en el carrusel superior &quot;Projekt (Más Importantes)&quot;
          </label>

          {auditReport && (
            <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong style={{ fontSize: 13 }}>Dictamen editorial automático</strong>
                <span className="badge badge-ok tabular">Puntaje {auditReport.score}/100</span>
              </div>
              {auditReport.findings.length === 0 ? (
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ok)' }}>Sin observaciones. Listo para publicar.</p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                  {auditReport.findings.map((f, i) => (
                    <li key={i}>
                      <strong>{f.issue}</strong> — {f.suggestion}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" onClick={runAudit}>
              <ShieldCheck size={14} />
              Auditar borrador
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {editingId ? <Save size={14} /> : <Plus size={14} />}
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Publicar en Blog'}
            </button>
          </div>
        </form>

        <section className="panel">
          <div className="panel-header" style={{ flexWrap: 'wrap' }}>
            <h2 className="panel-title">Mis publicaciones ({filteredPosts.length})</h2>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 9, top: 9, color: 'var(--ink-muted)' }} />
                <input
                  className="input"
                  style={{ padding: '6px 10px 6px 28px', width: 170, fontSize: 12.5 }}
                  placeholder="Buscar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="select"
                style={{ width: 'auto', padding: '6px 10px', fontSize: 12.5 }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'ALL' | PostStatus)}
              >
                <option value="ALL">Todos</option>
                <option value="PUBLICADO">Publicados</option>
                <option value="BORRADOR">Borradores</option>
                <option value="EN_REVISION">En revisión</option>
                <option value="ARCHIVADO">Archivados</option>
              </select>
            </div>
          </div>

          <div className="item-list">
            {filteredPosts.map((p) => (
              <div key={p.id} className={`item-row ${editingId === p.id ? 'selected' : ''}`}>
                <img className="item-thumb" src={resolveMediaUrl(p.imagen)} alt={p.titulo} />
                <div className="item-body">
                  <p className="item-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {p.titulo}
                    {p.destacado && <Star size={13} fill="#c47a2c" color="#c47a2c" />}
                  </p>
                  <p className="item-sub">
                    {p.categoria} · {p.fecha} · {p.status} · <span className="tabular">{p.views_count} vistas</span>
                  </p>
                </div>
                <div className="item-actions">
                  <button type="button" className="btn btn-sm" onClick={() => startEdit(p)} aria-label={`Editar ${p.titulo}`}>
                    <Pencil size={13} />
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(p)} aria-label={`Eliminar ${p.titulo}`}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <RealSitePreview title="Blog Personal · Publicaciones y Carrusel Projekt" siteTarget="blog" sectionHtml={sectionHtml} fullHtml={fullHtml} />
    </div>
  );
}
