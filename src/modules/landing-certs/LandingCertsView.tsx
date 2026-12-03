import { useMemo, useState } from 'react';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { cmsApi } from '@/core/api/cmsApi';
import type { LandingCertification, LandingSnapshot } from '@/core/model/types';
import { RealSitePreview } from '@/shared/components/RealSitePreview';
import { buildLandingPreviewHtml } from '@/shared/preview/renderSiteHtml';

interface LandingCertsViewProps {
  landing: LandingSnapshot;
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function LandingCertsView({ landing, onRefresh, onNotify }: LandingCertsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [year, setYear] = useState('2026');
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const previewSnapshot = useMemo<LandingSnapshot>(() => {
    if (!title.trim() && !issuer.trim()) return landing;
    const draft: LandingCertification = {
      id: editingId || '__draft__',
      title: title.trim() || 'Nueva certificación',
      issuer: issuer.trim() || 'Institución emisora',
      year: year.trim() || '2026',
      order_index: landing.certifications.length + 1,
      is_visible: isVisible,
    };
    const next = editingId
      ? landing.certifications.map((c) => (c.id === editingId ? draft : c))
      : [draft, ...landing.certifications];
    return { ...landing, certifications: next };
  }, [landing, editingId, title, issuer, year, isVisible]);

  const sectionHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'certs', true), [previewSnapshot]);
  const fullHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'full', false), [previewSnapshot]);

  function startEdit(c: LandingCertification) {
    setEditingId(c.id);
    setTitle(c.title);
    setIssuer(c.issuer);
    setYear(c.year);
    setIsVisible(c.is_visible);
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setYear('2026');
    setIsVisible(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title: title.trim(), issuer: issuer.trim(), year: year.trim(), credential_url: null, order_index: landing.certifications.length + 1, is_visible: isVisible };
      if (editingId) {
        await cmsApi.updateCertification(editingId, payload);
        onNotify('success', 'Certificación actualizada.');
      } else {
        await cmsApi.createCertification(payload);
        onNotify('success', 'Certificación agregada a tu Landing.');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Error guardando certificación.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c: LandingCertification) {
    if (!confirm(`¿Eliminar "${c.title}"?`)) return;
    try {
      await cmsApi.deleteCertification(c.id);
      if (editingId === c.id) resetForm();
      onNotify('info', 'Certificación eliminada.');
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo eliminar.');
    }
  }

  return (
    <div className="split-workspace">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <form className="panel form-stack" onSubmit={handleSubmit}>
          <div className="panel-header" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="panel-title">{editingId ? 'Editar certificación' : 'Nueva certificación o curso'}</h2>
              <p className="panel-desc">Aparece en la lista estilizada #certificaciones de tu Landing.</p>
            </div>
            {editingId && (
              <button type="button" className="btn btn-sm" onClick={resetForm}>
                <X size={14} /> Cancelar
              </button>
            )}
          </div>

          <div className="field">
            <label>Nombre del curso o certificación</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej. AWS Academy Cloud Security Foundations" required />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Institución emisora</label>
              <input className="input" value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder="Ej. Amazon Web Services (AWS)" required />
            </div>
            <div className="field">
              <label>Año</label>
              <input className="input" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026" required />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} />
            Visible en la Landing pública
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {editingId ? <Save size={14} /> : <Plus size={14} />}
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Agregar certificación'}
            </button>
          </div>
        </form>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Certificaciones registradas ({landing.certifications.length})</h2>
          </div>
          <div className="item-list">
            {landing.certifications.map((c) => (
              <div key={c.id} className={`item-row ${editingId === c.id ? 'selected' : ''}`}>
                <div className="item-body">
                  <p className="item-title">{c.title}</p>
                  <p className="item-sub">
                    {c.issuer} · <span className="tabular">{c.year}</span>
                  </p>
                </div>
                <div className="item-actions">
                  <button type="button" className="btn btn-sm" onClick={() => startEdit(c)} aria-label={`Editar ${c.title}`}>
                    <Pencil size={13} />
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(c)} aria-label={`Eliminar ${c.title}`}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <RealSitePreview title="Landing · Certificaciones y Cursos" siteTarget="landing" sectionHtml={sectionHtml} fullHtml={fullHtml} />
    </div>
  );
}
