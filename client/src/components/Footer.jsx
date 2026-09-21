import { Terminal, ArrowUp, Database } from 'lucide-react';

const Footer = ({ user, dbStatus }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fullName = user?.full_name || 'Harry Golde Amante';
  const bio = user?.bio || '4th-year BSIT student specializing in web development and data analytics. Hands-on experience building full-stack apps with Django, React, Node.js, and PostgreSQL.';

  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        background: '#07090e',
        padding: '60px 0 30px',
        position: 'relative',
      }}
    >
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '40px', marginBottom: '40px' }}>
          
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                }}
              >
                <Terminal size={20} />
              </div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.2rem', color: '#ffffff' }}>
                Harry Amante<span style={{ color: 'var(--accent-cyan)' }}>.dev</span>
              </div>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: '340px' }}>
              {bio}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '1rem', color: '#ffffff', marginBottom: '16px' }}>Navigation</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <a href="#overview" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Overview</a>
              <a href="#projects" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Featured Projects</a>
              <a href="#skills" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Skills Dashboard</a>
              <a href="#experience" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Work Experience</a>
              <a href="#blog" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Articles & Insights</a>
            </div>
          </div>

          {/* System & DB Status */}
          <div>
            <h4 style={{ fontSize: '1rem', color: '#ffffff', marginBottom: '16px' }}>Database Architecture</h4>
            <div
              style={{
                padding: '16px',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: dbStatus ? '#6ee7b7' : '#f87171' }}>
                <Database size={15} />
                <span style={{ fontWeight: 600 }}>{dbStatus ? 'Aiven Cloud PG Connected' : 'DB Disconnected'}</span>
              </div>
              <div>12 PostgreSQL Tables actively queried via Express.js REST API.</div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div
          style={{
            paddingTop: '30px',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <div>
            © {new Date().getFullYear()} {fullName}. All rights reserved. Built with React, Vite, Express, Django & PostgreSQL.
          </div>

          <button
            onClick={scrollToTop}
            className="btn btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.82rem', gap: '6px' }}
          >
            <span>Back to top</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
