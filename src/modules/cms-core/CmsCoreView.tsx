import { useState } from 'react';
import { Archive, CheckCircle, Plus, Send, Trash2 } from 'lucide-react';
import { cmsApi } from '@/core/api/cmsApi';
import type { CmsDocument, CmsTemplate } from '@/core/model/types';

interface CmsCoreViewProps {
  templates: CmsTemplate[];
  documents: CmsDocument[];
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function CmsCoreView({ templates, documents, onRefresh, onNotify }: CmsCoreViewProps) {
  const [name, setName] = useState('');
  const [targetType, setTargetType] = useState<'LANDING_CV' | 'DEV_BLOG'>('DEV_BLOG');
  const [allowEdit, setAllowEdit] = useState(true);
  const [saving, setSaving] = useState(false);

  async function createTpl(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await cmsApi.createTemplate({
        name: name.trim(),
        target_type: targetType,
        is_default: false,
        allow_published_edit: allowEdit,
        metadata_contract: [
          { field_key: 'categoria', expected_type: 'STRING', is_required: true },
          { field_key: 'reading_time', expected_type: 'INT', is_required: false },
        ],
        layout_structure: { regions: ['header', 'main_canvas', 'footer'] },
      });
      setName('');
      onNotify('success', 'Plantilla CMS Core registrada.');
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo crear la plantilla.');
    } finally {
      setSaving(false);
    }
  }

  async function runDocAction(doc: CmsDocument, action: 'review' | 'publish' | 'archive' | 'delete') {
    try {
      if (action === 'review') await cmsApi.submitDocumentReview(doc.document_id);
      if (action === 'publish') await cmsApi.publishDocument(doc.document_id);
      if (action === 'archive') await cmsApi.archiveDocument(doc.document_id);
      if (action === 'delete') await cmsApi.deleteDocument(doc.document_id);
      onNotify('success', `Transición "${action}" aplicada sobre ${doc.slug}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Invariante del dominio bloqueó la operación.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="dash-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Plantillas activas ({templates.length})</h2>
              <p className="panel-desc">Definen el contrato de metadatos y la mutabilidad post-publicación.</p>
            </div>
          </div>

          <div className="item-list">
            {templates.map((t) => (
              <div key={t.template_id} className="item-row" style={{ alignItems: 'flex-start' }}>
                <div className="item-body">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="item-title">{t.name}</span>
                    <span className="badge badge-accent">{t.target_type}</span>
                    {t.is_default && <span className="badge badge-ok">Por defecto</span>}
                  </div>
                  <p className="item-sub" style={{ whiteSpace: 'normal', marginTop: 4 }}>
                    Edición tras publicar: <strong>{t.allow_published_edit ? 'Permitida' : 'Bloqueada (inmutable)'}</strong> ·{' '}
                    Campos contrato: {t.metadata_contract.map((m) => m.field_key).join(', ')}
                  </p>
                </div>
                {!t.is_default && templates.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={async () => {
                      try {
                        await cmsApi.deleteTemplate(t.template_id);
                        onNotify('info', 'Plantilla eliminada con reasignación automática.');
                        await onRefresh();
                      } catch (err) {
                        onNotify('error', err instanceof Error ? err.message : 'Error eliminando plantilla.');
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <form className="panel form-stack" onSubmit={createTpl}>
          <div className="panel-header" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="panel-title">Registrar plantilla</h2>
              <p className="panel-desc">Usa POST /api/v1/templates con Idempotency-Key automático.</p>
            </div>
          </div>

          <div className="field">
            <label>Nombre de plantilla</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Plantilla Bitácora Técnica" required />
          </div>

          <div className="field">
            <label>Tipo destino (inmutable)</label>
            <select className="select" value={targetType} onChange={(e) => setTargetType(e.target.value as 'LANDING_CV' | 'DEV_BLOG')}>
              <option value="LANDING_CV">LANDING_CV (Portafolio / Landing)</option>
              <option value="DEV_BLOG">DEV_BLOG (Artículos de Blog)</option>
            </select>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={allowEdit} onChange={(e) => setAllowEdit(e.target.checked)} />
            Permitir edición directa después de publicar (allow_published_edit)
          </label>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Plus size={14} />
            {saving ? 'Creando...' : 'Crear plantilla'}
          </button>
        </form>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Documentos sincronizados en CMS Core ({documents.length})</h2>
            <p className="panel-desc">Ciclo de estados: BORRADOR → EN_REVISION → PUBLICADO (con frozen_template) → ARCHIVADO.</p>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Documento / Slug</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Plantilla congelada</th>
              <th style={{ textAlign: 'right' }}>Transiciones</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((d) => (
              <tr key={d.document_id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{d.title}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-muted)' }}>{d.slug}</div>
                </td>
                <td>
                  <span className="badge badge-muted">{d.content_type}</span>
                </td>
                <td>
                  <span className={`badge ${d.status === 'PUBLICADO' ? 'badge-ok' : d.status === 'ARCHIVADO' ? 'badge-muted' : 'badge-warn'}`}>
                    {d.status}
                  </span>
                </td>
                <td style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                  {d.frozen_template ? 'Congelada al publicar' : 'Pendiente'}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    {d.status === 'BORRADOR' && (
                      <button type="button" className="btn btn-sm" onClick={() => runDocAction(d, 'review')} title="Enviar a revisión">
                        <Send size={12} /> Revisar
                      </button>
                    )}
                    {(d.status === 'BORRADOR' || d.status === 'EN_REVISION') && (
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => runDocAction(d, 'publish')} title="Publicar">
                        <CheckCircle size={12} /> Publicar
                      </button>
                    )}
                    {d.status === 'PUBLICADO' && (
                      <button type="button" className="btn btn-sm" onClick={() => runDocAction(d, 'archive')} title="Archivar definitivo">
                        <Archive size={12} /> Archivar
                      </button>
                    )}
                    {(d.status === 'BORRADOR' || d.status === 'EN_REVISION') && (
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => runDocAction(d, 'delete')} title="Eliminar borrador">
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
