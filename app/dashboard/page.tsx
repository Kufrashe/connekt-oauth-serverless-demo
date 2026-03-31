import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

const API_BASE = "https://connekt.social/api/v1";

// Server Component fetches data securely without exposing tokens to the browser!
export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('connekt_access_token')?.value;

  if (!token) {
    redirect('/');
  }

  // Fetch the data Server-Side
  const headers = { 'Authorization': `Bearer ${token}` };
  
  const meRes = await fetch(`${API_BASE}/me`, { headers, next: { revalidate: 0 } });
  if (meRes.status === 401) {
    // Token expired or invalid
    redirect('/api/auth/login');
  }
  const meData = await meRes.json();
  const user = meData.user;

  const postsRes = await fetch(`${API_BASE}/me/posts?per_page=50`, { headers, next: { revalidate: 60 } });
  const postsData = await postsRes.json();
  
  const posts = postsData.posts || [];
  const totalPosts = postsData.total || posts.length;
  const totalLikes = posts.reduce((sum: number, p: any) => sum + (p.likes_count || 0), 0);
  const totalComments = posts.reduce((sum: number, p: any) => sum + (p.comments_count || 0), 0);
  
  const sortedPosts = [...posts].sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
  const topPost = sortedPosts.length > 0 ? sortedPosts[0] : null;
  const recentPosts = posts.slice(0, 3);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">📊</span>
          <span className="logo-text">Connekt Insights Serverless</span>
        </div>
        <nav className="auth-nav">
          <Link href="/" className="btn-outline">
            Home
          </Link>
        </nav>
      </header>

      <main className="main-content">
        <div className="animate-fade-in">
          <div className="dashboard-header">
            <div className="user-profile">
              {user?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="avatar" src={user.avatar_url} alt="Avatar" />
              ) : (
                <div className="avatar-placeholder">
                  {user?.username ? user.username[0] : "?"}
                </div>
              )}
              <div className="user-info">
                <h2 className="user-name">{user?.name}</h2>
                <p className="user-handle">@{user?.username}</p>
                {user?.bio && <p className="user-bio">{user.bio}</p>}
              </div>
            </div>
          </div>

          <div className="dashboard-grid animate-slide-up">
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-value">{totalPosts}</div>
              <div className="stat-label">Total Posts</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">❤️</div>
              <div className="stat-value">{totalLikes}</div>
              <div className="stat-label">Total Likes</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">💬</div>
              <div className="stat-value">{totalComments}</div>
              <div className="stat-label">Total Comments</div>
            </div>

            <div className="card col-span-2">
              <h3 className="card-title">Top Performing Post</h3>
              {topPost ? (
                <div className="post-preview">
                  <p className="post-content">{topPost.content}</p>
                  <div className="post-meta">
                    <span className="meta-tag">❤️ {topPost.likes_count} Likes</span>
                    <span className="meta-tag">💬 {topPost.comments_count} Comments</span>
                    <span className="meta-date">{topPost.created_at?.slice(0, 10)}</span>
                  </div>
                </div>
              ) : (
                <p style={{ color: "var(--text-secondary)" }}>No posts found.</p>
              )}
            </div>

            <div className="card col-span-1">
              <h3 className="card-title">Recent Activity</h3>
              {recentPosts?.length > 0 ? (
                <ul className="recent-list">
                  {recentPosts.map((post: any, i: number) => (
                    <li key={i} className="recent-item">
                      <div className="recent-meta">
                        <span>{post.likes_count} ❤️</span>
                        <span>{post.comments_count} 💬</span>
                      </div>
                      <div className="recent-date">{post.created_at?.slice(0, 10)}</div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: "var(--text-secondary)" }}>No recent activity.</p>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Powered by <a href="https://dev.connekt.social">Connekt Studio</a> OAuth API (Next.js App Router)
        </p>
      </footer>
    </div>
  );
}
