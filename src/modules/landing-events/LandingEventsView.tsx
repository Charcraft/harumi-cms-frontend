import { useMemo, useState } from 'react';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '@/core/api/cmsApi';
import type { LandingEvent, LandingSnapshot, MediaAsset } from '@/core/model/types';
import { ImagePickerField } from '@/shared/components/ImagePickerField';
import { RealSitePreview } from '@/shared/components/RealSitePreview';
import { buildLandingPreviewHtml } from '@/shared/preview/renderSiteHtml';

interface LandingEventsViewProps {
  landing: LandingSnapshot;
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
  onMediaUploaded: (asset: MediaAsset) => void;
  onNotify: (tone: 'success' | 'error' | 'info', msg: string) => void;
}

export function LandingEventsView({ landing, media, onRefresh, onMediaUploaded, onNotify }: LandingEventsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tag, setTag] = useState('Torneo');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/site/imagenes/campeonato-nacional-de-robotica.jpeg');
  const [eventDate, setEventDate] = useState('2026-10');
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const previewSnapshot = useMemo<LandingSnapshot>(() => {
    if (!title.trim() && !description.trim()) return landing;
    const draft: LandingEvent = {
      id: editingId || '__draft__',
      tag: tag.trim() || 'Evento',
      title: title.trim() || 'Nuevo evento',
      description: description.trim() || 'Descripción del evento...',
      image_url: imageUrl,
      event_date: eventDate,
      order_index: landing.events.length + 1,
      is_visible: isVisible,
    };
    const next = editingId
      ? landing.events.map((ev) => (ev.id === editingId ? draft : ev))
      : [draft, ...landing.events];
    return { ...landing, events: next };
  }, [landing, editingId, tag, title, description, imageUrl, eventDate, isVisible]);

  const sectionHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'events', true), [previewSnapshot]);
  const fullHtml = useMemo(() => buildLandingPreviewHtml(previewSnapshot, 'full', false), [previewSnapshot]);

  function startEdit(ev: LandingEvent) {
    setEditingId(ev.id);
    setTag(ev.tag);
    setTitle(ev.title);
    setDescription(ev.description);
    setImageUrl(ev.image_url);
    setEventDate(ev.event_date || '');
    setIsVisible(ev.is_visible);
  }

  function resetForm() {
    setEditingId(null);
    setTag('Torneo');
    setTitle('');
    setDescription('');
    setImageUrl('/site/imagenes/campeonato-nacional-de-robotica.jpeg');
    setEventDate('2026-10');
    setIsVisible(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        tag: tag.trim(),
        title: title.trim(),
        description: description.trim(),
        image_url: imageUrl.trim(),
        event_date: eventDate.trim() || null,
        order_index: landing.events.length + 1,
        is_visible: isVisible,
      };
      if (editingId) {
        await cmsApi.updateEvent(editingId, payload);
        onNotify('success', `Evento "${title}" actualizado.`);
      } else {
        await cmsApi.createEvent(payload);
        onNotify('success', `Evento "${title}" publicado en la Landing.`);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Error guardando evento.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(ev: LandingEvent) {
    if (!confirm(`¿Eliminar el evento "${ev.title}"?`)) return;
    try {
      await cmsApi.deleteEvent(ev.id);
      if (editingId === ev.id) resetForm();
      onNotify('info', `Evento eliminado.`);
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
              <h2 className="panel-title">{editingId ? 'Editar evento' : 'Agregar evento o logro'}</h2>
              <p className="panel-desc">Se despliega con fotografía y etiqueta en la sección #eventos.</p>
            </div>
            {editingId && (
              <button type="button" className="btn btn-sm" onClick={resetForm}>
                <X size={14} /> Cancelar
              </button>
            )}
          </div>

          <div className="form-row">
            <div className="field">
              <label>Etiqueta</label>
              <input className="input" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Torneo, Concurso, Proyecto integrador" required />
            </div>
            <div className="field">
              <label>Fecha o año</label>
              <input className="input" value={eventDate} onChange={(e) => setEventDate(e.target.value)} placeholder="2026-10" />
            </div>
          </div>

          <div className="field">
            <label>Título del evento</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej. Hackathon Estatal Chiapas 2026" required />
          </div>

          <div className="field">
            <label>Reseña o descripción</label>
            <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>

          <ImagePickerField
            label="Fotografía del evento"
            value={imageUrl}
            media={media}
            onChange={setImageUrl}
            onMediaUploaded={onMediaUploaded}
          />

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} />
            Visible en la Landing pública
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {editingId ? <Save size={14} /> : <Plus size={14} />}
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Agregar evento'}
            </button>
          </div>
        </form>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Eventos registrados ({landing.events.length})</h2>
          </div>
          <div className="item-list">
            {landing.events.map((ev) => (
              <div key={ev.id} className={`item-row ${editingId === ev.id ? 'selected' : ''}`}>
                <img className="item-thumb" src={resolveMediaUrl(ev.image_url)} alt={ev.title} />
                <div className="item-body">
                  <p className="item-title">{ev.title}</p>
                  <p className="item-sub">
                    {ev.tag} {ev.event_date ? `· ${ev.event_date}` : ''}
                  </p>
                </div>
                <div className="item-actions">
                  <button type="button" className="btn btn-sm" onClick={() => startEdit(ev)} aria-label={`Editar ${ev.title}`}>
                    <Pencil size={13} />
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(ev)} aria-label={`Eliminar ${ev.title}`}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <RealSitePreview title="Landing · Sección Eventos" siteTarget="landing" sectionHtml={sectionHtml} fullHtml={fullHtml} />
    </div>
  );
}
