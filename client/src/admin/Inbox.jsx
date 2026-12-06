import { useEffect, useState } from 'react';
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { supabase, unwrap } from './supabase';
import { ConfirmDialog, useToast } from './ui';

const when = (iso) =>
  new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function Inbox() {
  const toast = useToast();
  const [messages, setMessages] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    supabase
      .from('contact_messages')
      .select('id, name, email, message, is_read, created_at')
      .order('created_at', { ascending: false })
      .then((res) => setMessages(unwrap(res)))
      .catch((err) => {
        toast(err.message, 'error');
        setMessages([]);
      });
  }, [toast]);

  const setRead = async (m, is_read) => {
    try {
      unwrap(await supabase.from('contact_messages').update({ is_read }).eq('id', m.id));
      setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, is_read } : x)));
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const open = (m) => {
    setOpenId(openId === m.id ? null : m.id);
    if (!m.is_read) setRead(m, true);
  };

  const remove = async () => {
    const m = pendingDelete;
    setPendingDelete(null);
    try {
      unwrap(await supabase.from('contact_messages').delete().eq('id', m.id));
      setMessages((list) => list.filter((x) => x.id !== m.id));
      toast('Message deleted');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const unread = messages?.filter((m) => !m.is_read).length || 0;

  return (
    <>
      <div className="admin-head">
        <h1>Inbox</h1>
        <p className="hint">{messages ? (unread ? `${unread} unread` : 'All caught up') : ''}</p>
      </div>
      {messages === null ? (
        <p aria-busy="true">Loading…</p>
      ) : messages.length === 0 ? (
        <div className="empty">
          <p>No messages yet. Messages sent from the contact form appear here.</p>
        </div>
      ) : (
        <ul className="inbox">
          {messages.map((m) => (
            <li key={m.id} className={`message${m.is_read ? '' : ' is-unread'}`}>
              <button type="button" className="message__summary" aria-expanded={openId === m.id} onClick={() => open(m)}>
                <span className="message__from">
                  {!m.is_read && <span className="visually-hidden">Unread: </span>}
                  {m.name}
                </span>
                <span className="message__preview">{m.message}</span>
                <span className="message__date tabular">{when(m.created_at)}</span>
              </button>
              {openId === m.id && (
                <div className="message__body">
                  <p className="message__email">{m.email}</p>
                  <p className="message__text">{m.message}</p>
                  <div className="row">
                    <a className="button button--small" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message')}`}>
                      <Reply size={16} aria-hidden="true" /> Reply by email
                    </a>
                    <button type="button" className="button button--secondary button--small" onClick={() => setRead(m, !m.is_read)}>
                      {m.is_read ? <Mail size={16} aria-hidden="true" /> : <MailOpen size={16} aria-hidden="true" />}
                      {m.is_read ? 'Mark as unread' : 'Mark as read'}
                    </button>
                    <button type="button" className="button button--danger button--small" onClick={() => setPendingDelete(m)}>
                      <Trash2 size={16} aria-hidden="true" /> Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete the message from ${pendingDelete?.name || ''}?`}
        body="This can’t be undone."
        confirmLabel="Delete message"
        onConfirm={remove}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
