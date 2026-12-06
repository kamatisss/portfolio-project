import { useEffect, useMemo, useRef, useState } from 'react';
import { FileUp, Loader2 } from 'lucide-react';
import { supabase, unwrap } from './supabase';
import { uploadResume } from './uploads';
import { Field, useToast, useUnsavedChanges, validate } from './ui';

const GROUPS = [
  {
    title: 'Basics',
    fields: [
      { name: 'full_name', type: 'text', label: 'Full name', required: true, max: 120 },
      { name: 'headline', type: 'text', label: 'Role', required: true, max: 120, hint: 'Shown under your name, e.g. "Junior Full-Stack Developer & Data Analyst".' },
      { name: 'value_statement', type: 'textarea', rows: 2, label: 'Value statement', max: 220, hint: 'One specific sentence about what you do for a team.' },
      { name: 'bio', type: 'textarea', rows: 4, label: 'Short bio', max: 800 },
      { name: 'location', type: 'text', label: 'Location', max: 80 },
      { name: 'open_to_remote', type: 'checkbox', label: 'Open to remote work' },
    ],
  },
  {
    title: 'Education',
    fields: [
      { name: 'degree', type: 'text', label: 'Degree', max: 120 },
      { name: 'school', type: 'text', label: 'School', max: 150 },
      { name: 'graduation_year', type: 'text', label: 'Graduation year', max: 4, hint: 'For example: 2026' },
    ],
  },
  {
    title: 'Contact and links',
    fields: [
      { name: 'email', type: 'text', label: 'Public email', max: 254 },
      { name: 'github_url', type: 'url', label: 'GitHub URL' },
      { name: 'linkedin_url', type: 'url', label: 'LinkedIn URL' },
      { name: 'phone', type: 'text', label: 'Phone', max: 40, hint: 'Stays private unless you turn on the option below.' },
      { name: 'show_phone', type: 'checkbox', label: 'Show my phone number on the site' },
    ],
  },
  {
    title: 'Photo and sharing',
    fields: [
      { name: 'photo', type: 'image', urlField: 'photo_url', altField: 'photo_alt', label: 'Photo (optional)' },
      { name: 'seo_title', type: 'text', label: 'Page title in search results', max: 70 },
      { name: 'seo_description', type: 'textarea', rows: 2, label: 'Description in search results', max: 170 },
    ],
  },
];
const FIELDS = GROUPS.flatMap((g) => g.fields);
const SECTIONS = [
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['certifications', 'Certifications'],
  ['testimonials', 'Testimonial'],
  ['articles', 'Articles'],
  ['contact', 'Contact'],
];

export default function ProfileEditor() {
  const toast = useToast();
  const [initial, setInitial] = useState(null);
  const [values, setValues] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    supabase
      .from('profile')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then((res) => {
        const row = unwrap(res);
        const v = { ...row, graduation_year: row?.graduation_year ? String(row.graduation_year) : '' };
        setInitial(v);
        setValues(v);
      })
      .catch((err) => toast(err.message, 'error'));
  }, [toast]);

  const dirty = useMemo(() => values && initial && JSON.stringify(values) !== JSON.stringify(initial), [values, initial]);
  const guard = useUnsavedChanges(Boolean(dirty));

  if (!values) return <p aria-busy="true">Loading…</p>;

  const setValue = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  };

  const persist = async (patch) => unwrap(await supabase.from('profile').update(patch).eq('id', 1));

  const save = async (e) => {
    e.preventDefault();
    const found = validate(FIELDS, values);
    if (values.graduation_year && !/^\d{4}$/.test(values.graduation_year)) found.graduation_year = 'Enter a four-digit year.';
    setErrors(found);
    if (Object.keys(found).length) {
      toast('Fix the highlighted fields, then save again.', 'error');
      return;
    }
    setSaving(true);
    try {
      const patch = {};
      for (const f of FIELDS) {
        const cols = f.type === 'image' ? [f.urlField, f.altField] : [f.name];
        for (const c of cols) patch[c] = typeof values[c] === 'string' ? values[c].trim() || null : values[c];
      }
      patch.graduation_year = values.graduation_year ? Number(values.graduation_year) : null;
      patch.sections = values.sections;
      await persist(patch);
      setInitial(values);
      toast('Profile saved');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onResume = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadResume(file, values.full_name);
      await persist({ resume_url: url });
      setValues((v) => ({ ...v, resume_url: url }));
      setInitial((v) => ({ ...v, resume_url: url }));
      toast('Résumé uploaded');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
      fileRef.current.value = '';
    }
  };

  const removeResume = async () => {
    try {
      await persist({ resume_url: null });
      setValues((v) => ({ ...v, resume_url: null }));
      setInitial((v) => ({ ...v, resume_url: null }));
      toast('Résumé removed from the site');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <form className="editor" onSubmit={save} noValidate>
      <div className="admin-head">
        <h1>Profile and settings</h1>
      </div>

      {GROUPS.map((g) => (
        <fieldset key={g.title} className="editor__group">
          <legend>{g.title}</legend>
          {g.fields.map((f) => (
            <Field key={f.name} field={f} values={values} setValue={setValue} error={errors[f.name]} />
          ))}
        </fieldset>
      ))}

      <fieldset className="editor__group">
        <legend>Résumé</legend>
        <p className="hint">
          {values.resume_url ? (
            <>
              Visitors can download your current résumé.{' '}
              <a href={values.resume_url} target="_blank" rel="noreferrer">
                Open the PDF
              </a>
            </>
          ) : (
            'No résumé uploaded. The “Download résumé” button stays hidden until you add one.'
          )}
        </p>
        <input ref={fileRef} type="file" accept="application/pdf" className="visually-hidden" id="resume-file" onChange={(e) => onResume(e.target.files[0])} />
        <div className="row">
          <button type="button" className="button button--secondary button--small" onClick={() => fileRef.current.click()} disabled={uploading}>
            {uploading ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <FileUp size={16} aria-hidden="true" />}
            {uploading ? 'Uploading…' : values.resume_url ? 'Replace résumé (PDF)' : 'Upload résumé (PDF)'}
          </button>
          {values.resume_url && (
            <button type="button" className="button button--secondary button--small" onClick={removeResume}>
              Remove résumé
            </button>
          )}
        </div>
      </fieldset>

      <fieldset className="editor__group">
        <legend>Sections on the homepage</legend>
        <p className="hint">Turn a section off to hide it without deleting its content.</p>
        <div className="toggles">
          {SECTIONS.map(([key, label]) => (
            <div className="field field--checkbox" key={key}>
              <input
                type="checkbox"
                id={`section-${key}`}
                checked={values.sections?.[key] !== false}
                onChange={(e) => setValue('sections', { ...values.sections, [key]: e.target.checked })}
              />
              <label htmlFor={`section-${key}`}>{label}</label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="editor__bar">
        <button type="submit" className="button" disabled={saving || !dirty}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {dirty && <span className="hint">Unsaved changes</span>}
      </div>
      {guard}
    </form>
  );
}
