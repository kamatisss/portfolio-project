import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Check, Copy, Pencil } from 'lucide-react';
import { hasEditorSession } from '../lib/session';

/** "Edit" shortcut next to a section, only shown in a browser signed in to the editor. */
export function EditLink({ to, label }) {
  const [show] = useState(hasEditorSession);
  if (!show) return null;
  return (
    <Link to={`/admin/${to}`} className="edit-link" aria-label={`Edit ${label}`}>
      <Pencil size={14} aria-hidden="true" />
      Edit
    </Link>
  );
}

/** Copies the email address and confirms in place. */
export function CopyEmailButton({ email, className = 'button button--secondary' }) {
  const [state, setState] = useState('idle'); // idle | copied | failed
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!email) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState('copied');
    } catch {
      setState('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2200);
  };

  return (
    <button type="button" className={`${className} copy-email`} onClick={copy} data-state={state}>
      <span className="copy-email__icon" aria-hidden="true">
        {state === 'copied' ? <Check size={18} /> : <Copy size={18} />}
      </span>
      <span>{state === 'copied' ? 'Email copied' : state === 'failed' ? email : 'Copy email'}</span>
      <span className="visually-hidden" role="status">
        {state === 'copied' ? `${email} copied to clipboard` : ''}
      </span>
    </button>
  );
}

/**
 * Project cover: the uploaded screenshot, or a quiet typographic placeholder
 * until a real screenshot is added (no stock photos pretending to be work).
 */
export function ProjectCover({ project, sizes = '(min-width: 900px) 60vw, 100vw', eager = false }) {
  if (project.cover_url) {
    return (
      <img
        className="cover"
        src={project.cover_url}
        alt={project.cover_alt || ''}
        sizes={sizes}
        width="1600"
        height="1000"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
      />
    );
  }
  return (
    <div className="cover cover--placeholder" aria-hidden="true">
      <ol className="cover__layers">
        {(project.stack?.length ? project.stack : [project.title]).slice(0, 5).map((layer, i) => (
          <li key={layer} style={{ '--i': i }}>
            {layer}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Skeleton({ width = '100%', height = '1em', style }) {
  return <span className="skeleton" style={{ width, height, ...style }} aria-hidden="true" />;
}
