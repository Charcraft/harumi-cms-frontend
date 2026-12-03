import { useState } from 'react';
import { ExternalLink, Monitor, Smartphone, Tablet } from 'lucide-react';
import { API_BASE_URL } from '@/core/api/cmsApi';

type ViewportMode = 'desktop' | 'tablet' | 'mobile';

interface RealSitePreviewProps {
  title: string;
  siteTarget: 'landing' | 'blog';
  sectionHtml: string;
  fullHtml: string;
}

export function RealSitePreview({ title, siteTarget, sectionHtml, fullHtml }: RealSitePreviewProps) {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [scope, setScope] = useState<'section' | 'full'>('section');

  const liveUrl = siteTarget === 'landing' ? `${API_BASE_URL}/site/landing/` : `${API_BASE_URL}/site/blog/`;

  return (
    <aside className="preview-shell" aria-label={`Vista previa real de ${title}`}>
      <div className="preview-toolbar">
        <div className="preview-label">
          <span className="live-dot" />
          <span>{title}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div className="segmented" role="group" aria-label="Alcance de vista previa">
            <button type="button" className={scope === 'section' ? 'active' : ''} onClick={() => setScope('section')}>
              Sección
            </button>
            <button type="button" className={scope === 'full' ? 'active' : ''} onClick={() => setScope('full')}>
              Página completa
            </button>
          </div>

          <div className="segmented" role="group" aria-label="Tamaño de pantalla">
            <button type="button" className={viewport === 'desktop' ? 'active' : ''} onClick={() => setViewport('desktop')} title="Escritorio">
              <Monitor size={14} />
            </button>
            <button type="button" className={viewport === 'tablet' ? 'active' : ''} onClick={() => setViewport('tablet')} title="Tablet 768px">
              <Tablet size={14} />
            </button>
            <button type="button" className={viewport === 'mobile' ? 'active' : ''} onClick={() => setViewport('mobile')} title="Móvil 390px">
              <Smartphone size={14} />
            </button>
          </div>

          <a className="btn btn-sm" href={liveUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={13} />
            Ver real
          </a>
        </div>
      </div>

      <div className="preview-stage">
        <iframe
          title={`Vista previa CSS real: ${title}`}
          className={`preview-frame vp-${viewport}`}
          srcDoc={scope === 'section' ? sectionHtml : fullHtml}
          sandbox="allow-scripts allow-same-origin"
        />
      </div>
    </aside>
  );
}
