import { useState } from 'react';
import { Lock, Mail } from 'lucide-react';
import { cmsApi } from '@/core/api/cmsApi';
import type { AuthSession } from '@/core/model/types';

interface LoginViewProps {
  onSuccess: (session: AuthSession) => void;
}

export function LoginView({ onSuccess }: LoginViewProps) {
  const [email, setEmail] = useState('harumi@harumi.dev');
  const [password, setPassword] = useState('HarumiCMS2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await cmsApi.login(email, password);
      onSuccess(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
          <div className="cms-brand-mark" style={{ width: 40, height: 40, fontSize: 17 }}>
            H
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, letterSpacing: '-0.025em' }}>Harumi.Dev Studio</h1>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--ink-muted)' }}>
              Gestor de contenido para Landing Profesional y Blog
            </p>
          </div>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-email">Correo institucional o administrativo</label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--ink-muted)' }} />
              <input
                id="login-email"
                type="email"
                className="input"
                style={{ paddingLeft: 34 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="login-password">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--ink-muted)' }} />
              <input
                id="login-password"
                type="password"
                className="input"
                style={{ paddingLeft: 34 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div
              style={{
                background: 'var(--danger-bg)',
                color: 'var(--danger)',
                padding: '9px 12px',
                borderRadius: 8,
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: '10px 16px' }}>
            {loading ? 'Verificando acceso...' : 'Entrar al CMS'}
          </button>
        </form>

        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)', fontSize: 12.5, color: 'var(--ink-muted)' }}>
          <div style={{ fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: 8 }}>Accesos de demostración</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ flex: 1 }}
              onClick={() => {
                setEmail('harumi@harumi.dev');
                setPassword('HarumiCMS2026!');
              }}
            >
              Admin (Harumi)
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ flex: 1 }}
              onClick={() => {
                setEmail('editor@harumi.dev');
                setPassword('EditorCMS2026!');
              }}
            >
              Editor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
