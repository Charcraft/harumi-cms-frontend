import { useRef, useState } from 'react';
import { Copy, Download, ExternalLink, Trash2, Upload } from 'lucide-react';
import { API_BASE_URL, cmsApi, resolveMediaUrl } from '@/core/api/cmsApi';
import type { AuditLogItem, LandingSnapshot, MediaAsset } from '@/core/model/types';

interface ToolsMediaViewProps {
  landing: LandingSnapshot;
  media: MediaAsset[];
  auditLogs: AuditLogItem[];
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function ToolsMediaView({ landing, media, auditLogs, onRefresh, onNotify }: ToolsMediaViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      onNotify('info', 'Selecciona una imagen JPEG, PNG o WEBP.');
      return;
    }
    setUploading(true);
    try {
      await cmsApi.uploadMedia(file, altText.trim());
      setAltText('');
      if (fileRef.current) fileRef.current.value = '';
      onNotify('success', 'Imagen subida y disponible en tu biblioteca.');
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Error subiendo imagen.');
    } finally {
      setUploading(false);
    }
  }

  async function downloadBackup() {
    try {
      const data = await cmsApi.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `harumi-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify('success', 'Respaldo JSON descargado.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo exportar respaldo.');
    }
  }

  function copyUrl(url: string) {
    navigator.clipboard.writeText(resolveMediaUrl(url));
    onNotify('info', 'URL copiada al portapapeles.');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="dash-grid">
        {/* Upload + Gallery */}
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Biblioteca de Medios ({media.length})</h2>
              <p className="panel-desc">Todas las fotografías originales de Harumi + imágenes nuevas con alt_text validado.</p>
            </div>
          </div>

          <form
            onSubmit={handleUpload}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr auto',
              gap: 10,
              marginBottom: 18,
              padding: 14,
              background: 'var(--bg-subtle)',
              borderRadius: 10,
            }}
          >
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="input" required />
            <input
              className="input"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Texto alternativo (alt_text obligatorio)..."
              minLength={3}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={uploading}>
              <Upload size={14} />
              {uploading ? 'Subiendo...' : 'Subir'}
            </button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 12 }}>
            {media.map((m) => (
              <div
                key={m.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  overflow: 'hidden',
                  background: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <img
                  src={resolveMediaUrl(m.url)}
                  alt={m.alt_text}
                  style={{ width: '100%', height: 112, objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: 10, flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {m.filename}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', flex: 1 }}>{m.alt_text}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-sm" style={{ flex: 1 }} onClick={() => copyUrl(m.url)}>
                      <Copy size={12} /> URL
                    </button>
                    {m.source !== 'gallery' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={async () => {
                          await cmsApi.deleteMedia(m.id);
                          onNotify('info', 'Imagen eliminada.');
                          await onRefresh();
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Practical Tools Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="panel">
            <div className="panel-header" style={{ marginBottom: 12 }}>
              <div>
                <h2 className="panel-title">Vista previa en Google (SEO)</h2>
                <p className="panel-desc">Así aparece tu portafolio en resultados de búsqueda.</p>
              </div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, border: '1px solid var(--border)', background: '#fff' }}>
              <div style={{ fontSize: 12, color: '#4d5156', marginBottom: 2 }}>{API_BASE_URL}/site/landing/</div>
              <div style={{ fontSize: 17, color: '#1a0dab', fontWeight: 600, marginBottom: 4 }}>{landing.profile.seo_title}</div>
              <div style={{ fontSize: 13, color: '#4d5156', lineHeight: 1.45 }}>{landing.profile.seo_description}</div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header" style={{ marginBottom: 12 }}>
              <div>
                <h2 className="panel-title">Herramientas y API Docs</h2>
                <p className="panel-desc">Respaldo portátil y documentación interactiva OpenAPI 3.1.</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <button type="button" className="btn btn-primary" onClick={downloadBackup}>
                <Download size={14} />
                Exportar respaldo completo (.json)
              </button>
              <a className="btn" href={`${API_BASE_URL}/docs`} target="_blank" rel="noreferrer">
                <ExternalLink size={14} />
                Documentación Swagger UI (/docs)
              </a>
              <a className="btn" href={`${API_BASE_URL}/redoc`} target="_blank" rel="noreferrer">
                <ExternalLink size={14} />
                Documentación ReDoc (/redoc)
              </a>
              <a className="btn" href={`${API_BASE_URL}/openapi.json`} target="_blank" rel="noreferrer">
                <ExternalLink size={14} />
                Especificación OpenAPI JSON
              </a>
            </div>
          </section>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Bitácora de auditoría reciente</h2>
            <p className="panel-desc">Registro inmutable de ediciones y publicaciones en el CMS.</p>
          </div>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>Detalle</th>
              <th>Usuario</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="tabular" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  {new Date(log.created_at).toLocaleString('es-MX')}
                </td>
                <td>
                  <span className="badge badge-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                    {log.action}
                  </span>
                </td>
                <td>{log.entity_type}</td>
                <td style={{ color: 'var(--ink-secondary)' }}>{log.detail}</td>
                <td style={{ fontSize: 12 }}>{log.actor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
