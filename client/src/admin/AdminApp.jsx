import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useParams } from 'react-router';
import { ExternalLink, LogOut } from 'lucide-react';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import '../styles/admin.css';
import { supabase } from './supabase';
import { usePageMeta } from '../lib/usePageMeta';
import { ToastProvider } from './ui';
import Login from './Login';
import Dashboard from './Dashboard';
import CollectionList from './CollectionList';
import ItemEditor from './ItemEditor';
import ProfileEditor from './ProfileEditor';
import Inbox from './Inbox';
import { collections, dashboardOrder } from './collections';

function ListRoute() {
  const { collection } = useParams();
  return <CollectionList key={collection} />;
}

function EditorRoute() {
  const { collection, id = 'new' } = useParams();
  return <ItemEditor key={`${collection}/${id}`} />;
}

function useAdminSession() {
  const [state, setState] = useState(() =>
    supabase ? { status: 'checking', session: null, isAdmin: false } : { status: 'unconfigured' },
  );

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    const check = async (session) => {
      if (!session) return alive && setState({ status: 'signed-out', session: null, isAdmin: false });
      const { data, error } = await supabase.rpc('is_admin');
      if (alive) setState({ status: 'signed-in', session, isAdmin: !error && data === true });
    };
    supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: Supabase recommends not awaiting other calls inside this callback.
      setTimeout(() => check(session), 0);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}

function Shell({ email, children }) {
  return (
    <div className="admin">
      <a className="skip-link" href="#admin-main">
        Skip to content
      </a>
      <header className="admin-bar">
        <Link to="/admin" className="admin-bar__brand">
          <span className="brand__mark" aria-hidden="true">HA</span> Portfolio editor
        </Link>
        <nav aria-label="Editor sections" className="admin-nav">
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/profile">Profile</NavLink>
          {dashboardOrder.filter((k) => k !== 'skill-categories').map((key) => (
            <NavLink key={key} to={`/admin/${key}`}>
              {collections[key].label}
            </NavLink>
          ))}
          <NavLink to="/admin/inbox">Inbox</NavLink>
        </nav>
        <div className="admin-bar__tools">
          <a className="button button--secondary button--small" href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={16} aria-hidden="true" /> Preview site
          </a>
          <button
            type="button"
            className="button button--secondary button--small"
            onClick={() => supabase.auth.signOut()}
            title={email ? `Signed in as ${email}` : undefined}
          >
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </header>
      <main id="admin-main" className="admin-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}

export default function AdminApp() {
  usePageMeta({ title: 'Portfolio editor', noindex: true });
  const auth = useAdminSession();

  if (auth.status === 'unconfigured') {
    return (
      <main className="admin-center">
        <h1>The editor isn&rsquo;t connected yet</h1>
        <p>
          Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>client/.env</code> (or your host&rsquo;s
          environment variables), then restart the site.
        </p>
      </main>
    );
  }
  if (auth.status === 'checking') {
    return (
      <main className="admin-center" aria-busy="true">
        <p>Checking your sign-in…</p>
      </main>
    );
  }
  if (auth.status === 'signed-out') return <Login />;
  if (!auth.isAdmin) {
    return (
      <main className="admin-center">
        <h1>This account can&rsquo;t edit the portfolio</h1>
        <p>You&rsquo;re signed in as {auth.session.user.email}, which doesn&rsquo;t have editor access.</p>
        <button type="button" className="button" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </main>
    );
  }

  return (
    <ToastProvider>
      <Shell email={auth.session.user.email}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<ProfileEditor />} />
          <Route path="inbox" element={<Inbox />} />
          <Route path=":collection" element={<ListRoute />} />
          <Route path=":collection/new" element={<EditorRoute />} />
          <Route path=":collection/:id" element={<EditorRoute />} />
          <Route
            path="*"
            element={
              <p>
                This editor page doesn&rsquo;t exist. <Link to="/admin">Go to the dashboard</Link>.
              </p>
            }
          />
        </Routes>
      </Shell>
    </ToastProvider>
  );
}
