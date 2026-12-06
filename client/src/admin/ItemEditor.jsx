import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { supabase, unwrap } from './supabase';
import { collections } from './collections';
import { ConfirmDialog, Field, useToast, useUnsavedChanges, validate } from './ui';
import ProjectImages from './ProjectImages';

/** Columns a definition writes to (image fields map to two columns). */
function columnsOf(fields) {
  return fields.flatMap((f) => (f.type === 'image' ? [f.urlField, f.altField] : [f.name]));
}

function defaultsOf(fields) {
  const v = {};
  for (const f of fields) {
    if (f.type === 'image') {
      v[f.urlField] = null;
      v[f.altField] = '';
    } else if (f.type === 'tags' || f.type === 'lines') v[f.name] = [];
    else if (f.type === 'checkbox') v[f.name] = f.default ?? false;
    else v[f.name] = f.type === 'select' ? null : '';
  }
  return v;
}

/** Trim strings, turn empty optional values into null, drop blank lines. */
function clean(fields, values) {
  const out = {};
  for (const col of columnsOf(fields)) {
    let v = values[col];
    const f = fields.find((x) => x.name === col);
    if (f?.type === 'lines') v = (v || []).map((s) => s.trim()).filter(Boolean);
    if (typeof v === 'string') v = v.trim() || null;
    out[col] = v === undefined ? null : v;
  }
  return out;
}

export default function ItemEditor() {
  const { collection, id } = useParams();
  const config = collections[collection];
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const toast = useToast();

  const [initial, setInitial] = useState(null);
  const [values, setValues] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [goTo, setGoTo] = useState(null);

  useEffect(() => {
    if (!config) return;
    let alive = true;
    const load = async () => {
      try {
        let v;
        if (isNew) {
          v = defaultsOf(config.fields);
        } else {
          const row = unwrap(await supabase.from(config.table).select('*').eq('id', id).maybeSingle());
          if (!row) throw new Error('This item no longer exists.');
          v = { ...defaultsOf(config.fields), ...row };
          for (const f of config.fields) if (f.type === 'date' && v[f.name]) v[f.name] = String(v[f.name]).slice(0, 10);
        }
        if (alive) {
          setInitial(v);
          setValues(v);
          setErrors({});
        }
      } catch (err) {
        if (alive) {
          toast(err.message, 'error');
          navigate(`/admin/${collection}`);
        }
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [config, id, isNew, collection, navigate, toast]);

  const dirty = useMemo(() => values && initial && JSON.stringify(values) !== JSON.stringify(initial), [values, initial]);
  const guard = useUnsavedChanges(Boolean(dirty) && !goTo);

  // Navigate only after the saved state is recorded, so the unsaved-changes guard stays quiet.
  useEffect(() => {
    if (goTo) navigate(goTo, { replace: true });
  }, [goTo, navigate]);

  if (!config) return <p>This section doesn&rsquo;t exist. <Link to="/admin">Go to the dashboard</Link>.</p>;
  if (!values) return <p aria-busy="true">Loading…</p>;

  const setValue = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  };

  const save = async (e) => {
    e.preventDefault();
    const found = validate(config.fields, values);
    setErrors(found);
    if (Object.keys(found).length) {
      toast('Fix the highlighted fields, then save again.', 'error');
      document.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setSaving(true);
    try {
      const payload = clean(config.fields, values);
      if (isNew) {
        const { data: last } = await supabase.from(config.table).select('sort_order').order('sort_order', { ascending: false }).limit(1);
        payload.sort_order = (last?.[0]?.sort_order ?? -1) + 1;
        const row = unwrap(await supabase.from(config.table).insert(payload).select().single());
        setInitial(values);
        toast(`Saved ${config.singular}`);
        setGoTo(`/admin/${collection}/${row.id}`);
      } else {
        unwrap(await supabase.from(config.table).update(payload).eq('id', id));
        setInitial(values);
        toast('Changes saved');
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setConfirmDelete(false);
    try {
      unwrap(await supabase.from(config.table).delete().eq('id', id));
      toast(`Deleted ${config.singular}`);
      setGoTo(`/admin/${collection}`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const title = values[config.titleField];
  const publicPath = !isNew && values.visible && config.publicPath?.(initial);

  return (
    <>
      <Link to={`/admin/${collection}`} className="back">
        <ArrowLeft size={16} aria-hidden="true" /> {config.label}
      </Link>
      <form className="editor" onSubmit={save} noValidate>
        <div className="admin-head">
          <h1>{isNew ? `New ${config.singular}` : title || `Edit ${config.singular}`}</h1>
          {publicPath && (
            <a href={publicPath} target="_blank" rel="noreferrer" className="button button--secondary button--small">
              <ExternalLink size={16} aria-hidden="true" /> View on site
            </a>
          )}
        </div>

        <div className="editor__fields">
          {config.fields.map((f) => (
            <Field key={f.name} field={f} values={values} setValue={setValue} error={errors[f.name]} />
          ))}
        </div>

        <div className="editor__bar">
          <button type="submit" className="button" disabled={saving || (!dirty && !isNew)}>
            {saving ? 'Saving…' : isNew ? `Save ${config.singular}` : 'Save changes'}
          </button>
          {dirty && <span className="hint">Unsaved changes</span>}
          {!isNew && (
            <button type="button" className="button button--danger button--small editor__delete" onClick={() => setConfirmDelete(true)}>
              Delete {config.singular}
            </button>
          )}
        </div>
      </form>

      {config.children === 'project_images' && !isNew && <ProjectImages projectId={Number(id)} />}
      {config.children === 'project_images' && isNew && <p className="hint">Save the project first to add more screenshots.</p>}

      {guard}
      <ConfirmDialog
        open={confirmDelete}
        title={`Delete “${title || config.singular}”?`}
        body="This can’t be undone. To keep it but take it off the site, hide it instead."
        confirmLabel={`Delete ${config.singular}`}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
