import { Mail, ArrowRight, Code2, Server, Database } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './Icons';

const HeroSection = ({ user }) => {
  const profile = user || {
    full_name: 'Harry Golde Amante',
    professional_title: 'Junior Full-Stack Web Dev & Data Analyst',
    bio: '4th-year BSIT student specializing in web development and data analytics. Hands-on experience building full-stack apps with Django, React, Node.js, and PostgreSQL.',
    email: 'harryamante5@gmail.com',
    github_profile: 'https://github.com/kamatisss',
    linkedin_profile: 'https://linkedin.com/in/harryamante',
  };

  const firstName = profile.full_name ? profile.full_name.split(' ')[0] : 'Harry';

  const techBadges = [
    { name: 'Django & Python', icon: Code2, color: '#44b78b' },
    { name: 'React & Vite', icon: Code2, color: '#61dafb' },
    { name: 'Node.js & Express', icon: Server, color: '#68a063' },
    { name: 'PostgreSQL DB', icon: Database, color: '#336791' },
  ];

  return (
    <section id="overview" className="section-padding" style={{ paddingTop: '160px', position: 'relative' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '48px', alignItems: 'center' }} className="hero-grid">
          
          {/* Main Copy */}
          <div>
            {/* Status Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: 'var(--radius-full)',
                color: '#6ee7b7',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '24px',
              }}
            >
              <span className="pulse-dot" />
              <span>Available for Junior Developer & Data Analyst Roles</span>
            </div>

            {/* Name & Title */}
            <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', lineHeight: 1.1, marginBottom: '20px' }}>
              Hi, I'm <span className="gradient-text">{profile.full_name}</span>
            </h1>

            <h2 style={{ fontSize: '1.4rem', color: '#a5b4fc', fontWeight: 600, marginBottom: '20px' }}>
              {profile.professional_title}
            </h2>

            {/* Bio */}
            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', maxWidth: '680px', marginBottom: '36px', lineHeight: 1.7 }}>
              {profile.bio}
            </p>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '40px' }}>
              <a href="#projects" className="btn btn-primary">
                <span>View Portfolio Projects</span>
                <ArrowRight size={18} />
              </a>

              <a
                href={`mailto:${profile.email}`}
                className="btn btn-secondary"
              >
                <Mail size={18} />
                <span>Contact {firstName}</span>
              </a>

              {profile.github_profile && (
                <a
                  href={profile.github_profile}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '12px' }}
                  title="GitHub Profile"
                >
                  <GithubIcon size={20} />
                </a>
              )}

              {profile.linkedin_profile && (
                <a
                  href={profile.linkedin_profile}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  style={{ padding: '12px' }}
                  title="LinkedIn Profile"
                >
                  <LinkedinIcon size={20} />
                </a>
              )}
            </div>

            {/* Quick Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px' }}>
              <div className="glass-card" style={{ padding: '16px 20px' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-heading)' }}>
                  4th Year
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>BSIT Undergraduate</div>
              </div>

              <div className="glass-card" style={{ padding: '16px 20px' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-cyan)', fontFamily: 'var(--font-heading)' }}>
                  Full-Stack
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Web & Data Analytics</div>
              </div>

              <div className="glass-card" style={{ padding: '16px 20px' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-violet)', fontFamily: 'var(--font-heading)' }}>
                  3+
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Core Web Applications</div>
              </div>
            </div>
          </div>

          {/* Right Visual Card / Tech Stack */}
          <div style={{ position: 'relative' }}>
            <div
              className="glass-card"
              style={{
                padding: '36px',
                background: 'linear-gradient(145deg, rgba(20, 26, 42, 0.9), rgba(12, 16, 26, 0.95))',
                borderColor: 'rgba(99, 102, 241, 0.2)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff5f56' }} />
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ffbd2e' }} />
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#27c93f' }} />
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  developer.config.js
                </span>
              </div>

              {/* Code Snippet Display */}
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.88rem',
                  lineHeight: 1.8,
                  color: '#cbd5e1',
                  background: 'rgba(0, 0, 0, 0.4)',
                  padding: '20px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  marginBottom: '28px',
                }}
              >
                <div style={{ color: '#818cf8' }}>const developer = &#123;</div>
                <div style={{ paddingLeft: '20px' }}>
                  name: <span style={{ color: '#34d399' }}>"{profile.full_name}"</span>,<br />
                  role: <span style={{ color: '#38bdf8' }}>"Junior Full-Stack Dev & Data Analyst"</span>,<br />
                  stack: [<span style={{ color: '#fbbf24' }}>"Django"</span>, <span style={{ color: '#fbbf24' }}>"React"</span>, <span style={{ color: '#fbbf24' }}>"Node.js"</span>, <span style={{ color: '#fbbf24' }}>"PostgreSQL"</span>],<br />
                  database: <span style={{ color: '#a78bfa' }}>"Aiven Cloud PostgreSQL"</span>,<br />
                  status: <span style={{ color: '#34d399' }}>"READY_TO_CONTRIBUTE"</span>
                </div>
                <div style={{ color: '#818cf8' }}>&#125;;</div>
              </div>

              {/* Tech Stack Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {techBadges.map((badge, idx) => {
                  const IconComp = badge.icon;
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 14px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.85rem',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <IconComp size={16} style={{ color: badge.color }} />
                      <span>{badge.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @media (min-width: 992px) {
          .hero-grid {
            grid-template-columns: 1.1fr 0.9fr !important;
          }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;
