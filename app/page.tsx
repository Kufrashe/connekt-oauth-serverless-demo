import Link from 'next/link';
import { cookies } from 'next/headers';

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const token = cookieStore.get('connekt_access_token');

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">📊</span>
          <span className="logo-text">Connekt Insights Serverless</span>
        </div>
        <nav className="auth-nav">
          {token && (
            <Link href="/dashboard" className="btn-text">
              Dashboard
            </Link>
          )}
        </nav>
      </header>

      {params.error && (
        <div className="status-toast status-error animate-slide-up">
          Error Authenticating: {params.error}
        </div>
      )}

      <main className="main-content">
        <div className="hero animate-fade-in">
          <h1 className="hero-title">
            Unlock Your<br />
            <span className="text-gradient">Social Impact.</span>
          </h1>
          <p className="hero-subtitle">
            The 100% Serverless Edition powered by Next.js Server Components.
          </p>

          <div className="hero-actions">
            {!token ? (
              <a href="/api/auth/login" className="btn-primary btn-large">
                Sign in with Connekt
              </a>
            ) : (
              <Link href="/dashboard" className="btn-primary btn-large">
                Go to Dashboard
              </Link>
            )}
          </div>

          <div className="trust-badge">
            <span>🔒 Cryptographically Secure PKCE flow via Vercel Edge</span>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Powered by <a href="https://dev.connekt.social">Connekt Studio</a> OAuth API
        </p>
      </footer>
    </div>
  );
}
