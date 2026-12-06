import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { supabase } from './supabase';
import { collections, dashboardOrder } from './collections';

export default function Dashboard() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const entries = await Promise.all([
        ...dashboardOrder.map(async (key) => {
          const { data } = await supabase.from(collections[key].table).select('visible');
          const rows = data || [];
          return [key, { total: rows.length, hidden: rows.filter((r) => !r.visible).length }];
        }),
        (async () => {
          const { count } = await supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false);
          return ['inbox', { unread: count || 0 }];
        })(),
      ]);
      if (alive) setCounts(Object.fromEntries(entries));
    };
    load();
    return () => {
      alive = false;
    };
  }, []);

  const unread = counts.inbox?.unread;

  return (
    <>
      <div className="admin-head">
        <h1>Dashboard</h1>
        <p className="hint">Changes go live on the site as soon as you save. Keyboard shortcut to open this editor: Ctrl/Cmd + Shift + E.</p>
      </div>
      <ul className="dash-grid">
        <li>
          <Link to="/admin/inbox" className="dash-card">
            <strong>Inbox</strong>
            <span>{unread == null ? '…' : unread ? `${unread} unread message${unread === 1 ? '' : 's'}` : 'No unread messages'}</span>
          </Link>
        </li>
        <li>
          <Link to="/admin/profile" className="dash-card">
            <strong>Profile and settings</strong>
            <span>Name, headline, links, résumé, visible sections</span>
          </Link>
        </li>
        {dashboardOrder.map((key) => {
          const c = counts[key];
          return (
            <li key={key}>
              <Link to={`/admin/${key}`} className="dash-card">
                <strong>{collections[key].label}</strong>
                <span>{c ? `${c.total} total${c.hidden ? `, ${c.hidden} hidden` : ''}` : '…'}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
