import { useMemo } from 'react';
import { Check, EyeOff, Trash2 } from 'lucide-react';
import { cmsApi } from '@/core/api/cmsApi';
import type { BlogComment, BlogPost, LandingSnapshot } from '@/core/model/types';
import { RealSitePreview } from '@/shared/components/RealSitePreview';
import { buildBlogPreviewHtml } from '@/shared/preview/renderSiteHtml';

interface BlogCommentsViewProps {
  landing: LandingSnapshot;
  posts: BlogPost[];
  comments: BlogComment[];
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function BlogCommentsView({ landing, posts, comments, onRefresh, onNotify }: BlogCommentsViewProps) {
  const sectionHtml = useMemo(() => buildBlogPreviewHtml(landing, posts, comments, 'comments', true, null), [landing, posts, comments]);
  const fullHtml = useMemo(() => buildBlogPreviewHtml(landing, posts, comments, 'full', false, null), [landing, posts, comments]);

  async function toggleApprove(c: BlogComment) {
    try {
      await cmsApi.moderateComment(c.id, !c.approved);
      onNotify('success', !c.approved ? 'Comentario aprobado y visible en el blog.' : 'Comentario ocultado del blog público.');
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Error moderando comentario.');
    }
  }

  async function remove(c: BlogComment) {
    if (!confirm(`¿Eliminar definitivamente el comentario de ${c.autor}?`)) return;
    try {
      await cmsApi.deleteComment(c.id);
      onNotify('info', 'Comentario eliminado.');
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo eliminar.');
    }
  }

  return (
    <div className="split-workspace">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Bandeja de comentarios ({comments.length})</h2>
            <p className="panel-desc">Aprueba, oculta o elimina las reacciones enviadas por lectores del blog.</p>
          </div>
          <span className="badge badge-ok tabular">{comments.filter((c) => c.approved).length} visibles</span>
        </div>

        {comments.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>Aún no hay comentarios registrados.</p>
        ) : (
          <div className="item-list">
            {comments.map((c) => (
              <div key={c.id} className="item-row" style={{ alignItems: 'flex-start' }}>
                <div className="item-body">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="item-title">{c.autor}</span>
                    <span className="tabular" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                      {c.fecha}
                    </span>
                    <span className={`badge ${c.approved ? 'badge-ok' : 'badge-warn'}`}>
                      {c.approved ? 'Visible' : 'Oculto'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-secondary)' }}>&ldquo;{c.texto}&rdquo;</p>
                </div>
                <div className="item-actions">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => toggleApprove(c)}
                    title={c.approved ? 'Ocultar del blog' : 'Aprobar y mostrar'}
                  >
                    {c.approved ? <EyeOff size={13} /> : <Check size={13} />}
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(c)} title="Eliminar comentario">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <RealSitePreview title="Blog · Caja de Comentarios (Reacciones)" siteTarget="blog" sectionHtml={sectionHtml} fullHtml={fullHtml} />
    </div>
  );
}
