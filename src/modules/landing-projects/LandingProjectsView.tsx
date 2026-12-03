import { useMemo, useState } from 'react';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { cmsApi } from '@/core/api/cmsApi';
import type { LandingProject, LandingSnapshot } from '@/core/model/types';
import { RealSitePreview } from '@/shared/components/RealSitePreview';
import { buildLandingPreviewHtml } from '@/shared/preview/renderSiteHtml';

interface LandingProjectsViewProps {
  landing: LandingSnapshot;
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function LandingProjectsView({ landing, onRefresh, onNotify }: LandingProjectsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techText, setTechText] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const parsedTechs = useMemo(
    () => techText.split(',').map((t) => t.trim()).filter(Boolean),
    [techText],
  );

  const previewSnapshot = useMemo<LandingSnapshot>(() => {
    if (!title.trim() && !description.trim()) return landing;
    const draft: LandingProject = {
      id: editingId || '__draft__',
      title: title.trim() || 'Nuevo proyecto',
      description: description.trim() || 'Descripción del proyecto...',
      technologies: parsedTechs,
      repo_url: repoUrl || null,
      order_index: landing.projects.length + 1,
      is_visible: isVisible,
    };
    const next = editingId
      ? landing.projects.map((p) => (p.id === editingId ? draft : p))
      : [...landing.projects, draft];
    return { ...landing, projects: next };
  }, [landing, editingId, title, description, parsedTechs, repoUrl, isVisible]);

  const sectionHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'projects', true), [previewSnapshot]);
  const fullHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'full', false), [previewSnapshot]);

  function startEdit(p: LandingProject) {
    setEditingId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setTechText(p.technologies.join(', '));
    setRepoUrl(p.repo_url || '');
    setIsVisible(p.is_visible);
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setTechText('');
    setRepoUrl('');
    setIsVisible(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        technologies: parsedTechs,
        repo_url: repoUrl.trim() || null,
        demo_url: null,
        order_index: landing.projects.length + 1,
        is_visible: isVisible,
      };
      if (editingId) {
        await cmsApi.updateProject(editingId, payload);
        onNotify('success', `Proyecto "${title}" actualizado.`);
      } else {
        await cmsApi.createProject(payload);
        onNotify('success', `Proyecto "${title}" agregado.`);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo guardar el proyecto.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p: LandingProject) {
    if (!confirm(`¿Eliminar el proyecto "${p.title}"?`)) return;
    try {
      await cmsApi.deleteProject(p.id);
      if (editingId === p.id) resetForm();
      onNotify('info', `Proyecto "${p.title}" eliminado.`);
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
              <h2 className="panel-title">{editingId ? 'Editar proyecto' : 'Nuevo proyecto'}</h2>
              <p className="panel-desc">Se muestra en la cuadrícula #proyectos de tu portafolio.</p>
            </div>
            {editingId && (
              <button type="button" className="btn btn-sm" onClick={resetForm}>
                <X size={14} /> Cancelar
              </button>
            )}
          </div>

          <div className="field">
            <label>Nombre del proyecto</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej. Sistema Harumi CMS" required />
          </div>

          <div className="field">
            <label>Descripción</label>
            <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Qué problema resuelve y cómo lo construiste..." required />
          </div>

          <div className="field">
            <label>Tecnologías (separadas por coma)</label>
            <input className="input" value={techText} onChange={(e) => setTechText(e.target.value)} placeholder="FastAPI, React, TypeScript, SQLite" />
          </div>

          <div className="field">
            <label>Enlace a GitHub (opcional)</label>
            <input className="input" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/..." />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} />
            Visible en la Landing pública
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {editingId ? <Save size={14} /> : <Plus size={14} />}
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Agregar proyecto'}
            </button>
          </div>
        </form>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Proyectos publicados ({landing.projects.length})</h2>
          </div>
          <div className="item-list">
            {landing.projects.map((p) => (
              <div key={p.id} className={`item-row ${editingId === p.id ? 'selected' : ''}`}>
                <div className="item-body">
                  <p className="item-title">{p.title}</p>
                  <p className="item-sub">{p.technologies.join(' · ') || 'Sin etiquetas'}</p>
                </div>
                <div className="item-actions">
                  <button type="button" className="btn btn-sm" onClick={() => startEdit(p)} aria-label={`Editar ${p.title}`}>
                    <Pencil size={13} />
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(p)} aria-label={`Eliminar ${p.title}`}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <RealSitePreview title="Landing · Sección Proyectos" siteTarget="landing" sectionHtml={sectionHtml} fullHtml={fullHtml} />
    </div>
  );
}
