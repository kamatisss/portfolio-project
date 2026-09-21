import { useState, useEffect } from 'react';
import { Terminal, Menu, X, Database, RefreshCw, Send } from 'lucide-react';

const Navbar = ({ onSeed, seeding, dbStatus, user }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  const brandTitle = user?.professional_title || 'Junior Full-Stack Dev & Data Analyst';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

      const sections = ['overview', 'projects', 'skills', 'experience', 'certifications', 'testimonials', 'blog', 'contact'];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'overview', label: 'Overview' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'testimonials', label: 'Reviews' },
    { id: 'blog', label: 'Articles' },
    { id: 'contact', label: 'Contact' },
  ];

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 900,
        transition: 'all 0.3s ease',
        background: scrolled ? 'rgba(9, 11, 16, 0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid transparent',
        padding: scrolled ? '14px 0' : '22px 0',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Brand Logo */}
        <div
          onClick={() => scrollToSection('overview')}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)',
            }}
          >
            <Terminal size={22} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em', color: '#ffffff' }}>
              Harry Amante<span style={{ color: 'var(--accent-cyan)' }}>.dev</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {brandTitle}
            </div>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav style={{ display: 'none', alignItems: 'center', gap: '28px', '@media (minWidth: 992px)': { display: 'flex' } }} className="desktop-nav">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              style={{
                background: 'none',
                border: 'none',
                color: activeSection === link.id ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: activeSection === link.id ? 700 : 500,
                fontSize: '0.92rem',
                cursor: 'pointer',
                transition: 'color 0.2s ease',
                position: 'relative',
                padding: '4px 0',
              }}
            >
              {link.label}
              {activeSection === link.id && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: '-4px',
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: 'linear-gradient(90deg, #6366f1, #06b6d4)',
                    borderRadius: '2px',
                  }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* Action Controls & DB Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* DB Status Badge */}
          <div
            title="PostgreSQL Database Connection Status"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem',
              color: dbStatus ? '#6ee7b7' : '#f87171',
            }}
          >
            <Database size={13} />
            <span className="pulse-dot" style={{ backgroundColor: dbStatus ? '#10b981' : '#ef4444' }} />
            <span style={{ display: 'none', '@media (minWidth: 640px)': { display: 'inline' } }}>
              {dbStatus ? 'PG Active' : 'PG Offline'}
            </span>
          </div>

          {/* Reseed DB Button */}
          <button
            onClick={onSeed}
            disabled={seeding}
            title="Reseed database data from PostgreSQL"
            className="btn btn-secondary"
            style={{ padding: '8px 14px', fontSize: '0.8rem', gap: '6px' }}
          >
            <RefreshCw size={13} className={seeding ? 'spin-icon' : ''} />
            <span style={{ display: 'none', '@media (minWidth: 768px)': { display: 'inline' } }}>
              {seeding ? 'Seeding...' : 'Seed Data'}
            </span>
          </button>

          {/* Contact / Get in Touch CTA */}
          <button
            onClick={() => scrollToSection('contact')}
            className="btn btn-primary"
            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
          >
            <Send size={14} />
            <span>Contact Me</span>
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-subtle)',
              color: '#ffffff',
              padding: '8px',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            className="mobile-toggle"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            background: '#0d111a',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              style={{
                background: activeSection === link.id ? 'rgba(99, 102, 241, 0.15)' : 'none',
                border: 'none',
                color: activeSection === link.id ? '#a5b4fc' : 'var(--text-secondary)',
                padding: '10px 14px',
                borderRadius: '8px',
                textAlign: 'left',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {link.label}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: spin 1s linear infinite;
        }
        @media (min-width: 992px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
        @media (max-width: 991px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: flex !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
