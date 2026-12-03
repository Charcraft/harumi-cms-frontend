import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { cmsApi } from '@/core/api/cmsApi';
import type { LandingProfile, LandingSnapshot, MediaAsset } from '@/core/model/types';
import { ImagePickerField } from '@/shared/components/ImagePickerField';
import { RealSitePreview } from '@/shared/components/RealSitePreview';
import { buildLandingPreviewHtml } from '@/shared/preview/renderSiteHtml';

interface LandingHeroViewProps {
  landing: LandingSnapshot;
  media: MediaAsset[];
  onSaved: (profile: LandingProfile) => void;
  onMediaUploaded: (asset: MediaAsset) => void;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function LandingHeroView({ landing, media, onSaved, onMediaUploaded, onNotify }: LandingHeroViewProps) {
  const [form, setForm] = useState<LandingProfile>(landing.profile);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(landing.profile);
  }, [landing.profile]);

  const liveSnapshot = useMemo<LandingSnapshot>(() => ({ ...landing, profile: form }), [landing, form]);
  const sectionHtml = useMemo(() => buildLandingPreviewHtml(liveSnapshot, 'hero', true), [liveSnapshot]);
  const fullHtml = useMemo(() => buildLandingPreviewHtml(liveSnapshot, 'full', false), [liveSnapshot]);

  function setField<K extends keyof LandingProfile>(key: K, value: LandingProfile[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const { id: _id, updated_at: _upd, ...payload } = form;
      const updated = await cmsApi.updateProfile(payload);
      onSaved(updated);
      onNotify('success', 'Portada y estilo guardados. Ya se refleja en la Landing y Blog.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="split-workspace">
      <form className="panel form-stack" onSubmit={handleSave}>
        <div className="panel-header" style={{ marginBottom: 4 }}>
          <div>
            <h2 className="panel-title">Identidad y presentación</h2>
            <p className="panel-desc">Los cambios se ven al instante en la vista previa con tu CSS original.</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setForm(landing.profile)}>
            <RotateCcw size={13} />
            Descartar
          </button>
        </div>

        <div className="form-row">
          <div className="field">
            <label>Marca principal</label>
            <input className="input" value={form.logo_primary} onChange={(e) => setField('logo_primary', e.target.value)} required />
          </div>
          <div className="field">
            <label>Sufijo acento</label>
            <input className="input" value={form.logo_accent} onChange={(e) => setField('logo_accent', e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label>Saludo inicial</label>
            <input className="input" value={form.hero_greeting} onChange={(e) => setField('hero_greeting', e.target.value)} required />
          </div>
          <div className="field">
            <label>Nombre en cursiva</label>
            <input className="input" value={form.hero_name} onChange={(e) => setField('hero_name', e.target.value)} required />
          </div>
        </div>

        <div className="field">
          <label>Titular principal (H1)</label>
          <input className="input" value={form.hero_title} onChange={(e) => setField('hero_title', e.target.value)} required />
        </div>

        <div className="field">
          <label>Descripción profesional</label>
          <textarea className="textarea" value={form.hero_description} onChange={(e) => setField('hero_description', e.target.value)} required />
        </div>

        <div className="form-row">
          <div className="field">
            <label>Texto del botón CTA</label>
            <input className="input" value={form.cta_text} onChange={(e) => setField('cta_text', e.target.value)} required />
          </div>
          <div className="field">
            <label>Destino del botón</label>
            <input className="input" value={form.cta_href} onChange={(e) => setField('cta_href', e.target.value)} />
          </div>
        </div>

        <ImagePickerField
          label="Fotografía principal (con marco de moño)"
          value={form.profile_image}
          media={media}
          onChange={(url) => setField('profile_image', url)}
          onMediaUploaded={onMediaUploaded}
        />

        <div className="form-row">
          <div className="field">
            <label>Color acento rosa (--acento)</label>
            <div className="color-field">
              <input type="color" className="color-swatch" value={form.accent_color} onChange={(e) => setField('accent_color', e.target.value)} />
              <input className="input" value={form.accent_color} onChange={(e) => setField('accent_color', e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Color títulos lila (--titulo-lila)</label>
            <div className="color-field">
              <input type="color" className="color-swatch" value={form.title_lilac_color} onChange={(e) => setField('title_lilac_color', e.target.value)} />
              <input className="input" value={form.title_lilac_color} onChange={(e) => setField('title_lilac_color', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label>Nombre corto en Blog</label>
            <input className="input" value={form.blog_author_name} onChange={(e) => setField('blog_author_name', e.target.value)} required />
          </div>
          <div className="field">
            <label>Carrera / Rol en Blog</label>
            <input className="input" value={form.blog_author_role} onChange={(e) => setField('blog_author_role', e.target.value)} required />
          </div>
        </div>

        <div className="field">
          <label>Texto de pie de página (Footer)</label>
          <input className="input" value={form.footer_text} onChange={(e) => setField('footer_text', e.target.value)} required />
        </div>

        <div className="field">
          <label>Título SEO (pestaña del navegador)</label>
          <input className="input" value={form.seo_title} onChange={(e) => setField('seo_title', e.target.value)} required />
        </div>

        <div className="field">
          <label>Meta descripción SEO</label>
          <textarea className="textarea" style={{ minHeight: 70 }} value={form.seo_description} onChange={(e) => setField('seo_description', e.target.value)} required />
          <span className="field-hint">{form.seo_description.length} caracteres (ideal: 110–160)</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={15} />
            {saving ? 'Guardando...' : 'Guardar cambios en vivo'}
          </button>
        </div>
      </form>

      <RealSitePreview title="Landing Profesional · Portada y Hero" siteTarget="landing" sectionHtml={sectionHtml} fullHtml={fullHtml} />
    </div>
  );
}
