import { AlertCircle, ArrowRight, CheckCircle2, Clock, Eye, FileText, Users } from 'lucide-react';
import type { MetricsSummary, NavModuleId } from '@/core/model/types';

interface DashboardViewProps {
  metrics: MetricsSummary | null;
  days: number;
  onChangeDays: (days: number) => void;
  onNavigate: (target: NavModuleId) => void;
}

function fmtDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function DashboardView({ metrics, days, onChangeDays, onNavigate }: DashboardViewProps) {
  if (!metrics) {
    return (
      <div className="panel">
        <p style={{ margin: 0, color: 'var(--ink-muted)' }}>Cargando estadísticas desde Metrics API...</p>
      </div>
    );
  }

  const maxDaily = Math.max(1, ...metrics.daily_series.map((d) => d.total_views));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
        <div className="segmented" role="group" aria-label="Periodo de métricas">
          {[7, 14, 30].map((d) => (
            <button key={d} type="button" className={days === d ? 'active' : ''} onClick={() => onChangeDays(d)}>
              Últimos {d} días
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate('landing-hero')}>
            Editar Portada
          </button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onNavigate('blog-posts')}>
            Nueva publicación
          </button>
        </div>
      </div>

      {/* 4 Clean KPI Tiles */}
      <div className="kpi-strip">
        <div className="kpi-tile">
          <div className="kpi-label">
            <span>Visitas totales</span>
            <Eye size={16} color="var(--accent)" />
          </div>
          <div className="kpi-value">{metrics.total_views.toLocaleString('es-MX')}</div>
          <div className="kpi-foot">Landing + Blog en {metrics.period_days} días</div>
        </div>

        <div className="kpi-tile">
          <div className="kpi-label">
            <span>Visitantes únicos</span>
            <Users size={16} color="var(--lilac)" />
          </div>
          <div className="kpi-value">{metrics.unique_visitors.toLocaleString('es-MX')}</div>
          <div className="kpi-foot">Tasa de rebote: {metrics.bounce_rate_pct}%</div>
        </div>

        <div className="kpi-tile">
          <div className="kpi-label">
            <span>Tiempo promedio</span>
            <Clock size={16} color="var(--accent)" />
          </div>
          <div className="kpi-value">{fmtDuration(metrics.avg_dwell_time_sec)}</div>
          <div className="kpi-foot">Retención de lectura real</div>
        </div>

        <div className="kpi-tile">
          <div className="kpi-label">
            <span>Contenido activo</span>
            <FileText size={16} color="var(--lilac)" />
          </div>
          <div className="kpi-value">{metrics.published_posts + metrics.landing_items_count}</div>
          <div className="kpi-foot">
            {metrics.published_posts} posts · {metrics.landing_items_count} bloques Landing
          </div>
        </div>
      </div>

      <div className="dash-grid">
        {/* Daily Traffic Bar Chart (SVG) */}
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Actividad diaria por sitio</h2>
              <p className="panel-desc">Comparativa en vivo de visitas entre tu Landing Profesional y tu Blog Personal</p>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--ink-secondary)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#9e4464' }} />
                Landing
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#9d8bb0' }} />
                Blog
              </span>
            </div>
          </div>

          <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 190, paddingTop: 12, minWidth: 320 }}>
            {metrics.daily_series.map((pt, idx) => {
              const landPct = (pt.landing_views / maxDaily) * 100;
              const blogPct = (pt.blog_views / maxDaily) * 100;
              return (
                <div
                  key={pt.date}
                  style={{ flex: 1, minWidth: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%' }}
                  title={`${pt.date}: Landing ${pt.landing_views} · Blog ${pt.blog_views}`}
                >
                  <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 2 }}>
                    <div
                      style={{
                        height: `${Math.max(blogPct, 2)}%`,
                        background: '#b6a4cb',
                        borderRadius: '4px 4px 2px 2px',
                        minHeight: pt.blog_views ? 4 : 0,
                      }}
                    />
                    <div
                      style={{
                        height: `${Math.max(landPct, 2)}%`,
                        background: '#9e4464',
                        borderRadius: '2px 2px 4px 4px',
                        minHeight: pt.landing_views ? 4 : 0,
                      }}
                    />
                  </div>
                  <span className="tabular" style={{ fontSize: 10, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                    {metrics.daily_series.length > 10 && idx % 2 === 1 ? '' : pt.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
          </div>
        </section>

        {/* Site Split + Editorial Health */}
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Salud de tus sitios</h2>
              <p className="panel-desc">Revisión automática de SEO, carrusel y borradores</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
            {metrics.content_health.map((item) => {
              const jumpTo: NavModuleId =
                item.code === 'seo' || item.code === 'footer' ? 'landing-hero' : 'blog-posts';
              return (
                <div
                  key={item.code}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: item.status === 'ok' ? 'var(--bg-subtle)' : 'var(--warn-bg)',
                  }}
                >
                  {item.status === 'ok' ? (
                    <CheckCircle2 size={17} color="var(--ok)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertCircle size={17} color="var(--warn)" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{item.detail}</div>
                  </div>
                  {item.status === 'warning' && (
                    <button type="button" className="btn btn-sm" onClick={() => onNavigate(jumpTo)}>
                      Corregir
                      <ArrowRight size={12} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: 10 }}>
              Distribución por proyecto
            </div>
            {metrics.sites.map((s) => (
              <div key={s.site_slug} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                  <span style={{ fontWeight: 600 }}>{s.site_name}</span>
                  <span className="tabular" style={{ color: 'var(--ink-secondary)' }}>
                    {s.views_total} visitas ({s.share_pct}%)
                  </span>
                </div>
                <div style={{ height: 7, background: 'var(--bg-muted)', borderRadius: 99, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${s.share_pct}%`,
                      height: '100%',
                      background: s.site_slug === 'landing' ? '#9e4464' : '#9d8bb0',
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Top Content + Referrers */}
      <div className="dash-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Contenido más visitado</h2>
              <p className="panel-desc">Ranking unificado de tu Landing y artículos del Blog</p>
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Sitio</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Visitas</th>
              </tr>
            </thead>
            <tbody>
              {metrics.top_content.map((row) => (
                <tr key={row.id}>
                  <td style={{ fontWeight: 600 }}>{row.title}</td>
                  <td>
                    <span className={`badge ${row.site_slug === 'landing' ? 'badge-accent' : 'badge-muted'}`}>
                      {row.site_slug === 'landing' ? 'Landing' : 'Blog'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${row.status === 'PUBLICADO' ? 'badge-ok' : 'badge-warn'}`}>{row.status}</span>
                  </td>
                  <td className="tabular" style={{ textAlign: 'right', fontWeight: 600 }}>
                    {row.views.toLocaleString('es-MX')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Fuentes de tráfico</h2>
              <p className="panel-desc">Desde dónde llegan los visitantes a tus proyectos</p>
            </div>
          </div>
          <div className="item-list">
            {metrics.top_referrers.map((r) => (
              <div key={String(r.source)} className="item-row" style={{ justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{r.source}</span>
                <span className="badge badge-muted tabular">{r.visits} visitas</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
