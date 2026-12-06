import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { useBlocker } from 'react-router';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { slugify } from '../lib/format';
import { supabase, unwrap } from './supabase';
import { uploadImage } from './uploads';

/* ---------------- Toasts ---------------- */
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((text, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === 'error' ? 7000 : 3500);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.tone}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);

/* ---------------- Confirm dialog (native <dialog>: focus trap + Esc) ---------------- */
export function ConfirmDialog({ open, title, body, confirmLabel, tone = 'danger', onConfirm, onCancel }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog ref={ref} className="dialog" onCancel={(e) => (e.preventDefault(), onCancel())} aria-labelledby="dialog-title">
      <h2 id="dialog-title">{title}</h2>
      {body && <p>{body}</p>}
      <div className="dialog__actions">
        <button type="button" className="button button--secondary" onClick={onCancel} autoFocus>
          Cancel
        </button>
        <button type="button" className={`button ${tone === 'danger' ? 'button--danger' : ''}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

/* ---------------- Unsaved changes guard ---------------- */
// eslint-disable-next-line react-refresh/only-export-components
export function useUnsavedChanges(dirty) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);
  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title="Leave without saving?"
      body="Your changes on this page will be lost."
      confirmLabel="Leave without saving"
      onConfirm={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    />
  );
}

/* ---------------- Fields ---------------- */
function TagsInput({ id, value = [], onChange, describedBy }) {
  const [draft, setDraft] = useState('');
  const add = (text) => {
    const items = text.split(',').map((s) => s.trim()).filter(Boolean);
    if (items.length) onChange([...value, ...items.filter((i) => !value.includes(i))]);
    setDraft('');
  };
  return (
    <div className="tags">
      <ul className="tags__list">
        {value.map((tag) => (
          <li key={tag} className="tag">
            {tag}
            <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Remove ${tag}`}>
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <input
        id={id}
        className="input"
        value={draft}
        aria-describedby={describedBy}
        onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add(draft);
          } else if (e.key === 'Backspace' && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => draft && add(draft)}
        placeholder="Type and press Enter"
      />
    </div>
  );
}

function useOptions(options) {
  const [list, setList] = useState([]);
  useEffect(() => {
    if (!options) return;
    let alive = true;
    supabase
      .from(options.table)
      .select(`id, ${options.labelField}`)
      .order('sort_order')
      .then((res) => alive && setList(unwrap(res) || []))
      .catch(() => alive && setList([]));
    return () => {
      alive = false;
    };
  }, [options]);
  return list;
}

function SelectInput({ id, field, value, onChange, describedBy }) {
  const list = useOptions(field.options);
  return (
    <select
      id={id}
      className="input"
      value={value ?? ''}
      aria-describedby={describedBy}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
    >
      <option value="">{field.required ? 'Choose…' : 'None'}</option>
      {list.map((o) => (
        <option key={o.id} value={o.id}>
          {o[field.options.labelField]}
        </option>
      ))}
    </select>
  );
}

export function ImageInput({ id, url, alt, onChange, label }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const inputRef = useRef();
  const pick = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const newUrl = await uploadImage(file);
      onChange({ url: newUrl, alt });
      toast('Image uploaded');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      inputRef.current.value = '';
    }
  };
  return (
    <div className="image-input">
      {url ? <img src={url} alt="" className="image-input__preview" /> : <div className="image-input__empty">No image yet</div>}
      <div className="image-input__controls">
        <input ref={inputRef} id={id} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="visually-hidden" onChange={(e) => pick(e.target.files[0])} />
        <button type="button" className="button button--secondary button--small" onClick={() => inputRef.current.click()} disabled={busy}>
          {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <ImagePlus size={16} aria-hidden="true" />}
          {busy ? 'Uploading…' : url ? `Replace ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
        </button>
        {url && (
          <button type="button" className="button button--secondary button--small" onClick={() => onChange({ url: null, alt: '' })}>
            Remove
          </button>
        )}
      </div>
      {url && (
        <div className="field">
          <label htmlFor={`${id}-alt`}>Alt text</label>
          <input id={`${id}-alt`} className="input" value={alt || ''} onChange={(e) => onChange({ url, alt: e.target.value })} maxLength={250} />
          <p className="hint">Describe what the image shows for people who can&rsquo;t see it.</p>
        </div>
      )}
    </div>
  );
}

/** Renders one field from a collection definition. */
export function Field({ field, values, setValue, error }) {
  const id = useId();
  const hintId = field.hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  const value = values[field.name];
  const common = { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy };

  if (field.type === 'checkbox') {
    return (
      <div className="field field--checkbox">
        <input type="checkbox" {...common} checked={Boolean(value)} onChange={(e) => setValue(field.name, e.target.checked)} />
        <label htmlFor={id}>{field.label}</label>
      </div>
    );
  }

  let control;
  switch (field.type) {
    case 'textarea':
      control = <textarea className="input" rows={field.rows || 4} {...common} value={value ?? ''} maxLength={field.max} onChange={(e) => setValue(field.name, e.target.value)} />;
      break;
    case 'lines':
      control = (
        <textarea
          className="input"
          rows={5}
          {...common}
          value={(value || []).join('\n')}
          onChange={(e) => setValue(field.name, e.target.value.split('\n'))}
        />
      );
      break;
    case 'tags':
      control = <TagsInput id={id} value={value || []} onChange={(v) => setValue(field.name, v)} describedBy={describedBy} />;
      break;
    case 'select':
      control = <SelectInput id={id} field={field} value={value} onChange={(v) => setValue(field.name, v)} describedBy={describedBy} />;
      break;
    case 'image':
      control = (
        <ImageInput
          id={id}
          label={field.label}
          url={values[field.urlField]}
          alt={values[field.altField]}
          onChange={({ url, alt }) => {
            setValue(field.urlField, url);
            setValue(field.altField, alt);
          }}
        />
      );
      break;
    case 'slug':
      control = (
        <div className="slug-input">
          <input className="input" {...common} value={value ?? ''} maxLength={80} onChange={(e) => setValue(field.name, slugify(e.target.value))} />
          <button type="button" className="button button--secondary button--small" onClick={() => setValue(field.name, slugify(values[field.from]))}>
            Make from {field.from}
          </button>
        </div>
      );
      break;
    default:
      control = (
        <input
          className="input"
          type={field.type === 'url' ? 'url' : field.type === 'date' ? 'date' : 'text'}
          inputMode={field.type === 'url' ? 'url' : undefined}
          placeholder={field.type === 'url' ? 'https://' : undefined}
          {...common}
          value={value ?? ''}
          maxLength={field.max}
          onChange={(e) => setValue(field.name, e.target.value)}
        />
      );
  }

  return (
    <div className="field">
      {field.type === 'image' ? <span className="label">{field.label}</span> : <label htmlFor={id}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>}
      {control}
      {field.hint && <p className="hint" id={hintId}>{field.hint}</p>}
      {error && <p className="error" id={errId}>{error}</p>}
    </div>
  );
}

/** Validates values against field definitions. Returns { fieldName: message }. */
// eslint-disable-next-line react-refresh/only-export-components
export function validate(fields, values) {
  const errors = {};
  for (const f of fields) {
    const v = values[f.name];
    const empty = v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
    if (f.required && empty) errors[f.name] = `${f.label} is required.`;
    else if (f.type === 'url' && !empty && !/^https?:\/\/\S+\.\S+/.test(v)) errors[f.name] = 'Enter a full address starting with https://';
    else if (f.type === 'slug' && !empty && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) errors[f.name] = 'Use lowercase letters, numbers and single dashes.';
    else if (f.type === 'image' && values[f.urlField] && !String(values[f.altField] || '').trim()) errors[f.name] = 'Add alt text for the image.';
  }
  return errors;
}
