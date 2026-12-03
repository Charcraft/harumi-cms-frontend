import { useMemo, useState } from 'react';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { cmsApi } from '@/core/api/cmsApi';
import type { LandingSkill, LandingSnapshot } from '@/core/model/types';
import { RealSitePreview } from '@/shared/components/RealSitePreview';
import { buildLandingPreviewHtml } from '@/shared/preview/renderSiteHtml';

interface LandingSkillsViewProps {
  landing: LandingSnapshot;
  onRefresh: () => Promise<void>;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

const PRESET_ICONS = [
  { label: 'JavaScript', url: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
  { label: 'TypeScript', url: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg' },
  { label: 'React', url: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { label: 'FastAPI', url: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg' },
  { label: 'PostgreSQL', url: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
  { label: 'Git', url: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' },
];

export function LandingSkillsView({ landing, onRefresh, onNotify }: LandingSkillsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [iconUrl, setIconUrl] = useState(PRESET_ICONS[0].url);
  const [category, setCategory] = useState('Lenguaje');
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const previewSnapshot = useMemo<LandingSnapshot>(() => {
    if (!name.trim()) return landing;
    const draft: LandingSkill = {
      id: editingId || '__draft__',
      name: name.trim(),
      icon_url: iconUrl.trim(),
      category,
      order_index: landing.skills.length + 1,
      is_visible: isVisible,
    };
    const nextSkills = editingId
      ? landing.skills.map((s) => (s.id === editingId ? draft : s))
      : [...landing.skills, draft];
    return { ...landing, skills: nextSkills };
  }, [landing, editingId, name, iconUrl, category, isVisible]);

  const sectionHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'skills', true), [previewSnapshot]);
  const fullHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'full', false), [previewSnapshot]);

  function startEdit(s: LandingSkill) {
    setEditingId(s.id);
    setName(s.name);
    setIconUrl(s.icon_url);
    setCategory(s.category);
    setIsVisible(s.is_visible);
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setIconUrl(PRESET_ICONS[0].url);
    setCategory('Lenguaje');
    setIsVisible(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: name.trim(), icon_url: iconUrl.trim(), category, order_index: landing.skills.length + 1, is_visible: isVisible };
      if (editingId) {
        await cmsApi.updateSkill(editingId, payload);
        onNotify('success', `Lenguaje "${name}" actualizado.`);
      } else {
        await cmsApi.createSkill(payload);
        onNotify('success', `Lenguaje "${name}" agregado a tu Landing.`);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Error guardando lenguaje.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(s: LandingSkill) {
    if (!confirm(`¿Eliminar "${s.name}" de tus lenguajes?`)) return;
    try {
      await cmsApi.deleteSkill(s.id);
      if (editingId === s.id) resetForm();
      onNotify('info', `"${s.name}" eliminado.`);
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
              <h2 className="panel-title">{editingId ? 'Editar lenguaje' : 'Agregar lenguaje o tecnología'}</h2>
              <p className="panel-desc">Aparecerá en las tarjetas con flor seca de tu sección #lenguajes.</p>
            </div>
            {editingId && (
              <button type="button" className="btn btn-sm" onClick={resetForm}>
                <X size={14} /> Cancelar
              </button>
            )}
          </div>

          <div className="form-row">
            <div className="field">
              <label>Nombre</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. React, TypeScript..." required />
            </div>
            <div className="field">
              <label>Categoría</label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Lenguaje">Lenguaje</option>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Cloud">Cloud</option>
                <option value="Base de datos">Base de datos</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>URL del ícono SVG</label>
            <input className="input" value={iconUrl} onChange={(e) => setIconUrl(e.target.value)} required />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {PRESET_ICONS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setName((curr) => curr || p.label);
                    setIconUrl(p.url);
                  }}
                >
                  <img src={p.url} alt="" width={14} height={14} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} />
            Visible en la Landing pública
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {editingId ? <Save size={14} /> : <Plus size={14} />}
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Agregar lenguaje'}
            </button>
          </div>
        </form>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Lenguajes registrados ({landing.skills.length})</h2>
          </div>
          <div className="item-list">
            {landing.skills.map((s) => (
              <div key={s.id} className={`item-row ${editingId === s.id ? 'selected' : ''}`}>
                <div className="item-icon-box">
                  <img src={s.icon_url} alt={s.name} width={24} height={24} />
                </div>
                <div className="item-body">
                  <p className="item-title">{s.name}</p>
                  <p className="item-sub">
                    {s.category} · {s.is_visible ? 'Visible' : 'Oculto'}
                  </p>
                </div>
                <div className="item-actions">
                  <button type="button" className="btn btn-sm" onClick={() => startEdit(s)} aria-label={`Editar ${s.name}`}>
                    <Pencil size={13} />
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(s)} aria-label={`Eliminar ${s.name}`}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <RealSitePreview title="Landing · Sección Lenguajes" siteTarget="landing" sectionHtml={sectionHtml} fullHtml={fullHtml} />
    </div>
  );
}
