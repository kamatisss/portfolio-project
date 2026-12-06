import { useEffect, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useNavigate } from 'react-router';
import { Moon, Sun, Menu, X } from 'lucide-react';
import { ContentProvider, useContent, useSectionOn } from './ContentContext';
import { getTheme, setTheme } from '../lib/theme';
import { safeUrl } from '../lib/format';
import { GithubIcon, LinkedinIcon } from './Icons';
import '../styles/site.css';

function ThemeToggle() {
  const [theme, setLocal] = useState(getTheme);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="icon-button"
      onClick={() => {
        setTheme(next);
        setLocal(next);
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}

function Header() {
  const { data } = useContent();
  const on = useSectionOn();
  const [open, setOpen] = useState(false);
  const profile = data?.profile;
  const resume = safeUrl(profile?.resume_url);

  const links = [
    ['projects', 'Projects'],
    ['experience', 'Experience'],
    ['skills', 'Skills'],
    ['contact', 'Contact'],
  ].filter(([key]) => on(key));

  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <Link to="/" className="brand" aria-label="Harry Golde Amante, home">
          <span className="brand__mark" aria-hidden="true">HA</span>
          <span className="brand__name">{profile?.full_name || 'Harry Golde Amante'}</span>
        </Link>

        <nav
          className={`site-nav${open ? ' is-open' : ''}`}
          id="site-nav"
          aria-label="Main"
          onClick={(e) => e.target.closest('a') && setOpen(false)}
        >
          <ul>
            {links.map(([id, label]) => (
              <li key={id}>
                <Link to={`/#${id}`}>{label}</Link>
              </li>
            ))}
            {resume && (
              <li className="site-nav__resume">
                <a href={resume} className="button button--small button--secondary" target="_blank" rel="noreferrer">
                  Résumé (PDF)
                </a>
              </li>
            )}
          </ul>
        </nav>

        <div className="site-header__tools">
          <ThemeToggle />
          <button
            type="button"
            className="icon-button menu-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { data } = useContent();
  const p = data?.profile;
  const github = safeUrl(p?.github_url);
  const linkedin = safeUrl(p?.linkedin_url);
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <p>
          © {new Date().getFullYear()} {p?.full_name || 'Harry Golde Amante'}
        </p>
        <ul className="site-footer__links">
          {p?.email && (
            <li>
              <a href={`mailto:${p.email}`}>{p.email}</a>
            </li>
          )}
          {github && (
            <li>
              <a href={github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <GithubIcon size={18} aria-hidden="true" />
              </a>
            </li>
          )}
          {linkedin && (
            <li>
              <a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedinIcon size={18} aria-hidden="true" />
              </a>
            </li>
          )}
        </ul>
      </div>
    </footer>
  );
}

/** Hidden convenience entry to the editor: Ctrl/Cmd + Shift + E. Auth still applies. */
function useAdminShortcut() {
  const navigate = useNavigate();
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        navigate('/admin');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);
}

export default function SiteLayout() {
  useAdminShortcut();
  return (
    <ContentProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </ContentProvider>
  );
}

