import { useCallback, useEffect, useState } from 'react';
import { cmsApi, loadStoredSession, saveStoredSession } from '@/core/api/cmsApi';
import type {
  AuditLogItem,
  AuthSession,
  BlogComment,
  BlogPost,
  CmsDocument,
  CmsTemplate,
  LandingProfile,
  LandingSnapshot,
  MediaAsset,
  MetricsSummary,
  NavModuleId,
  ToastItem,
} from '@/core/model/types';

export function useCmsAppViewModel() {
  const [session, setSession] = useState<AuthSession | null>(() => loadStoredSession());
  const [active, setActive] = useState<NavModuleId>('dashboard');
  const [days, setDays] = useState(14);
  const [loading, setLoading] = useState(false);

  const [landing, setLanding] = useState<LandingSnapshot | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [templates, setTemplates] = useState<CmsTemplate[]>([]);
  const [documents, setDocuments] = useState<CmsDocument[]>([]);
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((tone: ToastItem['tone'], message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, tone, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshAll = useCallback(
    async (periodDays = days) => {
      if (!session) return;
      setLoading(true);
      try {
        const [l, p, c, m, t, d, met, logs] = await Promise.all([
          cmsApi.getLanding(),
          cmsApi.listPosts(),
          cmsApi.listComments(),
          cmsApi.listMedia(),
          cmsApi.listTemplates(),
          cmsApi.listDocuments(),
          cmsApi.getMetricsSummary(periodDays),
          cmsApi.getAuditLogs(25),
        ]);
        setLanding(l);
        setPosts(p);
        setComments(c);
        setMedia(m);
        setTemplates(t.items);
        setDocuments(d.items);
        setMetrics(met);
        setAuditLogs(logs);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Error cargando datos';
        if (msg.toLowerCase().includes('token') || msg.includes('401')) {
          saveStoredSession(null);
          setSession(null);
        } else {
          notify('error', msg);
        }
      } finally {
        setLoading(false);
      }
    },
    [session, days, notify],
  );

  useEffect(() => {
    if (session) {
      refreshAll(days);
    }
  }, [session, days, refreshAll]);

  function handleLogin(next: AuthSession) {
    saveStoredSession(next);
    setSession(next);
    notify('success', `Bienvenida, ${next.user.full_name}`);
  }

  function handleLogout() {
    saveStoredSession(null);
    setSession(null);
    setLanding(null);
  }

  function handleProfileSaved(profile: LandingProfile) {
    setLanding((prev) => (prev ? { ...prev, profile } : prev));
    cmsApi.getMetricsSummary(days).then(setMetrics).catch(() => {});
    cmsApi.getAuditLogs(25).then(setAuditLogs).catch(() => {});
  }

  function handleMediaUploaded(asset: MediaAsset) {
    setMedia((prev) => [asset, ...prev]);
  }

  return {
    session,
    active,
    setActive,
    days,
    setDays,
    loading,
    landing,
    posts,
    comments,
    media,
    templates,
    documents,
    metrics,
    auditLogs,
    toasts,
    notify,
    refreshAll,
    handleLogin,
    handleLogout,
    handleProfileSaved,
    handleMediaUploaded,
  };
}
