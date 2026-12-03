import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { cmsApi, resolveMediaUrl } from '@/core/api/cmsApi';
import type { MediaAsset } from '@/core/model/types';

interface ImagePickerFieldProps {
  label: string;
  value: string;
  media: MediaAsset[];
  onChange: (nextUrl: string) => void;
  onMediaUploaded?: (asset: MediaAsset) => void;
}

export function ImagePickerField({ label, value, media, onChange, onMediaUploaded }: ImagePickerFieldProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') || 'Imagen subida en Harumi CMS';
      const asset = await cmsApi.uploadMedia(file, alt);
      onChange(asset.url);
      onMediaUploaded?.(asset);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'No se pudo subir la imagen');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <select
          className="select"
          value={media.some((m) => m.url === value) ? value : '__custom__'}
          onChange={(e) => {
            if (e.target.value !== '__custom__') onChange(e.target.value);
          }}
        >
          {media.map((m) => (
            <option key={m.id} value={m.url}>
              {m.filename}
            </option>
          ))}
          <option value="__custom__">URL externa personalizada</option>
        </select>

        <button type="button" className="btn btn-sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
          <Upload size={14} />
          {uploading ? 'Subiendo...' : 'Subir'}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={handleFile} />
      </div>

      <input
        className="input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/site/imagenes/perfil.jpeg o https://..."
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
        <img
          src={resolveMediaUrl(value)}
          alt="Vista previa seleccionada"
          style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
        />
        <span className="field-hint">Se carga directamente en tu sitio y en la vista previa.</span>
      </div>
    </div>
  );
}
