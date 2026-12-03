import '@/core/styles/tokens.css';
import { useCmsAppViewModel } from '@/core/viewmodel/useCmsAppViewModel';
import { AppShell } from '@/core/view/AppShell';
import { LoginView } from '@/modules/auth/LoginView';
import { DashboardView } from '@/modules/dashboard/DashboardView';
import { LandingHeroView } from '@/modules/landing-hero/LandingHeroView';
import { LandingSkillsView } from '@/modules/landing-skills/LandingSkillsView';
import { LandingProjectsView } from '@/modules/landing-projects/LandingProjectsView';
import { LandingEventsView } from '@/modules/landing-events/LandingEventsView';
import { LandingCertsView } from '@/modules/landing-certs/LandingCertsView';
import { BlogPostsView } from '@/modules/blog-posts/BlogPostsView';
import { BlogCommentsView } from '@/modules/blog-comments/BlogCommentsView';
import { CmsCoreView } from '@/modules/cms-core/CmsCoreView';
import { ToolsMediaView } from '@/modules/tools-media/ToolsMediaView';

export function App() {
  const vm = useCmsAppViewModel();

  if (!vm.session) {
    return <LoginView onSuccess={vm.handleLogin} />;
  }

  return (
    <AppShell
      active={vm.active}
      onSelect={vm.setActive}
      user={vm.session.user}
      onLogout={vm.handleLogout}
      counts={{
        skills: vm.landing?.skills.length ?? 0,
        projects: vm.landing?.projects.length ?? 0,
        events: vm.landing?.events.length ?? 0,
        certs: vm.landing?.certifications.length ?? 0,
        posts: vm.posts.length,
        comments: vm.comments.length,
        media: vm.media.length,
      }}
      toasts={vm.toasts}
    >
      {!vm.landing ? (
        <div className="panel">
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
            {vm.loading ? 'Conectando con Harumi.Dev CMS API...' : 'No se pudieron cargar los datos iniciales.'}
          </p>
        </div>
      ) : (
        <>
          {vm.active === 'dashboard' && (
            <DashboardView
              metrics={vm.metrics}
              days={vm.days}
              onChangeDays={vm.setDays}
              onNavigate={vm.setActive}
            />
          )}

          {vm.active === 'landing-hero' && (
            <LandingHeroView
              landing={vm.landing}
              media={vm.media}
              onSaved={vm.handleProfileSaved}
              onMediaUploaded={vm.handleMediaUploaded}
              onNotify={vm.notify}
            />
          )}

          {vm.active === 'landing-skills' && (
            <LandingSkillsView landing={vm.landing} onRefresh={() => vm.refreshAll()} onNotify={vm.notify} />
          )}

          {vm.active === 'landing-projects' && (
            <LandingProjectsView landing={vm.landing} onRefresh={() => vm.refreshAll()} onNotify={vm.notify} />
          )}

          {vm.active === 'landing-events' && (
            <LandingEventsView
              landing={vm.landing}
              media={vm.media}
              onRefresh={() => vm.refreshAll()}
              onMediaUploaded={vm.handleMediaUploaded}
              onNotify={vm.notify}
            />
          )}

          {vm.active === 'landing-certs' && (
            <LandingCertsView landing={vm.landing} onRefresh={() => vm.refreshAll()} onNotify={vm.notify} />
          )}

          {vm.active === 'blog-posts' && (
            <BlogPostsView
              landing={vm.landing}
              posts={vm.posts}
              comments={vm.comments}
              media={vm.media}
              onRefresh={() => vm.refreshAll()}
              onMediaUploaded={vm.handleMediaUploaded}
              onNotify={vm.notify}
            />
          )}

          {vm.active === 'blog-comments' && (
            <BlogCommentsView
              landing={vm.landing}
              posts={vm.posts}
              comments={vm.comments}
              onRefresh={() => vm.refreshAll()}
              onNotify={vm.notify}
            />
          )}

          {vm.active === 'cms-core' && (
            <CmsCoreView
              templates={vm.templates}
              documents={vm.documents}
              onRefresh={() => vm.refreshAll()}
              onNotify={vm.notify}
            />
          )}

          {vm.active === 'tools-media' && (
            <ToolsMediaView
              landing={vm.landing}
              media={vm.media}
              auditLogs={vm.auditLogs}
              onRefresh={() => vm.refreshAll()}
              onNotify={vm.notify}
            />
          )}
        </>
      )}
    </AppShell>
  );
}

export default App;
