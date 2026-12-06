import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { supabase, unwrap } from './supabase';
import { ConfirmDialog, ImageInput, useToast } from './ui';

/** Extra screenshots for a project page: upload, caption, alt text, order, delete. */
export default function ProjectImages({ projectId }) {
  const toast = useToast();
  const [images, setImages] = useState([]);
  const [draft, setDraft] = useState({ url: null, alt: '', caption: '' });
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = useCallback(
    () =>
      supabase
        .from('project_images')
        .select('*')
        .eq('project_id', projectId)
        .order('sort_order')
        .order('id')
        .then((res) => setImages(unwrap(res)))
        .catch((err) => toast(err.message, 'error')),
    [projectId, toast],
  );

  useEffect(() => {
    load();
  }, [load]);

  const add = async () => {
    if (!draft.alt.trim()) {
      toast('Add alt text before saving the screenshot.', 'error');
      return;
    }
    try {
      unwrap(
        await supabase.from('project_images').insert({
          project_id: projectId,
          url: draft.url,
          alt: draft.alt.trim(),
          caption: draft.caption.trim() || null,
          sort_order: images.length,
        }),
      );
      setDraft({ url: null, alt: '', caption: '' });
      toast('Screenshot added');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const update = async (img, patch) => {
    try {
      unwrap(await supabase.from('project_images').update(patch).eq('id', img.id));
      setImages((list) => list.map((x) => (x.id === img.id ? { ...x, ...patch } : x)));
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const move = async (from, to) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setImages(next);
    try {
      await Promise.all(next.map((img, i) => supabase.from('project_images').update({ sort_order: i }).eq('id', img.id).then(unwrap)));
    } catch (err) {
      toast(err.message, 'error');
      load();
    }
  };

  const remove = async () => {
    const img = pendingDelete;
    setPendingDelete(null);
    try {
      unwrap(await supabase.from('project_images').delete().eq('id', img.id));
      setImages((list) => list.filter((x) => x.id !== img.id));
      toast('Screenshot deleted');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <section className="subeditor" aria-labelledby="shots-title">
      <h2 id="shots-title">Screenshots on the project page</h2>
      {images.length > 0 && (
        <ol className="shots">
          {images.map((img, i) => (
            <li key={img.id} className="shot">
              <img src={img.url} alt="" />
              <div className="shot__fields">
                <div className="field">
                  <label htmlFor={`alt-${img.id}`}>Alt text</label>
                  <input id={`alt-${img.id}`} className="input" defaultValue={img.alt} onBlur={(e) => e.target.value !== img.alt && update(img, { alt: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor={`cap-${img.id}`}>Caption</label>
                  <input
                    id={`cap-${img.id}`}
                    className="input"
                    defaultValue={img.caption || ''}
                    onBlur={(e) => e.target.value !== (img.caption || '') && update(img, { caption: e.target.value || null })}
                  />
                </div>
              </div>
              <div className="item__actions">
                <button type="button" className="icon-btn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move screenshot up">
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button type="button" className="icon-btn" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} aria-label="Move screenshot down">
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
                <button type="button" className="icon-btn icon-btn--danger" onClick={() => setPendingDelete(img)} aria-label="Delete screenshot">
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="shot-new">
        <ImageInput id="new-shot" label="Screenshot" url={draft.url} alt={draft.alt} onChange={({ url, alt }) => setDraft((d) => ({ ...d, url, alt }))} />
        {draft.url && (
          <>
            <div className="field">
              <label htmlFor="new-shot-caption">Caption (optional)</label>
              <input id="new-shot-caption" className="input" value={draft.caption} onChange={(e) => setDraft((d) => ({ ...d, caption: e.target.value }))} />
            </div>
            <button type="button" className="button button--small" onClick={add}>
              Add screenshot
            </button>
          </>
        )}
      </div>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this screenshot?"
        body="It will be removed from the project page."
        confirmLabel="Delete screenshot"
        onConfirm={remove}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  );
}
