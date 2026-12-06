import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Plus, Trash2 } from 'lucide-react';
import { supabase, unwrap } from './supabase';
import { collections } from './collections';
import { ConfirmDialog, useToast } from './ui';

/** Persist new positions for rows whose sort_order changed. */
async function saveOrder(table, rows) {
  const changed = rows.map((r, i) => ({ id: r.id, sort_order: i, before: r.sort_order })).filter((r) => r.before !== r.sort_order);
  await Promise.all(changed.map((r) => supabase.from(table).update({ sort_order: r.sort_order }).eq('id', r.id).then(unwrap)));
}

function ReorderList({ config, rows, onReorder, onToggle, onDelete, collectionKey }) {
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  const move = (from, to) => {
    if (to < 0 || to >= rows.length || from === to) return;
    const next = [...rows];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onReorder(next, item);
  };

  return (
    <ol className="item-list">
      {rows.map((row, i) => (
        <li
          key={row.id}
          className={`item${dragIndex === i ? ' is-dragging' : ''}${overIndex === i && dragIndex !== i ? ' is-over' : ''}${row.visible ? '' : ' is-hidden'}`}
          draggable
          onDragStart={(e) => {
            setDragIndex(i);
            e.dataTransfer.effectAllowed = 'move';
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setOverIndex(i);
          }}
          onDragEnd={() => {
            setDragIndex(null);
            setOverIndex(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (dragIndex !== null) move(dragIndex, i);
            setDragIndex(null);
            setOverIndex(null);
          }}
        >
          <span className="item__grip" aria-hidden="true" title="Drag to reorder">
            <GripVertical size={18} />
          </span>
          <div className="item__text">
            <Link to={`/admin/${collectionKey}/${row.id}`} className="item__title">
              {row[config.titleField] || 'Untitled'}
            </Link>
            <span className="item__meta">
              {!row.visible && <span className="pill">Hidden</span>}
              {config.describe(row)}
            </span>
          </div>
          <div className="item__actions">
            <button type="button" className="icon-btn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move ${row[config.titleField]} up`}>
              <ArrowUp size={16} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn" onClick={() => move(i, i + 1)} disabled={i === rows.length - 1} aria-label={`Move ${row[config.titleField]} down`}>
              <ArrowDown size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => onToggle(row)}
              aria-label={row.visible ? `Hide ${row[config.titleField]}` : `Show ${row[config.titleField]}`}
              title={row.visible ? 'Hide from the site' : 'Show on the site'}
            >
              {row.visible ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
            </button>
            <button type="button" className="icon-btn icon-btn--danger" onClick={() => onDelete(row)} aria-label={`Delete ${row[config.titleField]}`}>
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function CollectionList() {
  const { collection } = useParams();
  const config = collections[collection];
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [groups, setGroups] = useState([]);
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = useCallback(() => {
    if (!config) return Promise.resolve();
    return Promise.all([
      supabase.from(config.table).select('*').order('sort_order').order('id').then(unwrap),
      config.groupBy
        ? supabase.from(config.groupBy.table).select(`id, ${config.groupBy.labelField}`).order('sort_order').then(unwrap)
        : [],
    ])
      .then(([data, groupRows]) => {
        setRows(data);
        setGroups(groupRows);
      })
      .catch((err) => {
        toast(err.message, 'error');
        setRows([]);
      });
  }, [config, toast]);

  useEffect(() => {
    load();
  }, [load]);

  if (!config) return <p>This section doesn&rsquo;t exist. <Link to="/admin">Go to the dashboard</Link>.</p>;

  const reorder = async (subset, moved) => {
    // Optimistic update, then persist.
    const ids = new Set(subset.map((r) => r.id));
    const others = rows.filter((r) => !ids.has(r.id));
    const ordered = config.groupBy ? [...others, ...subset] : subset;
    setRows(ordered.map((r) => (ids.has(r.id) ? { ...r, sort_order: subset.indexOf(r) } : r)));
    try {
      await saveOrder(config.table, subset);
      toast(`Moved “${moved[config.titleField]}”`);
    } catch (err) {
      toast(err.message, 'error');
      load();
    }
  };

  const toggle = async (row) => {
    try {
      unwrap(await supabase.from(config.table).update({ visible: !row.visible }).eq('id', row.id));
      setRows((list) => list.map((r) => (r.id === row.id ? { ...r, visible: !r.visible } : r)));
      toast(row.visible ? `Hidden “${row[config.titleField]}”` : `Showing “${row[config.titleField]}”`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const remove = async () => {
    const row = pendingDelete;
    setPendingDelete(null);
    try {
      unwrap(await supabase.from(config.table).delete().eq('id', row.id));
      setRows((list) => list.filter((r) => r.id !== row.id));
      toast(`Deleted “${row[config.titleField]}”`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const listProps = { config, onToggle: toggle, onDelete: setPendingDelete, collectionKey: collection };

  return (
    <>
      <div className="admin-head">
        <h1>{config.label}</h1>
        <Link to={`/admin/${collection}/new`} className="button">
          <Plus size={18} aria-hidden="true" /> Add {config.singular}
        </Link>
      </div>
      {collection === 'skills' && (
        <p className="hint">
          Skills are grouped by category. <Link to="/admin/skill-categories">Edit or reorder categories</Link>.
        </p>
      )}

      {rows === null ? (
        <p aria-busy="true">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="empty">
          <p>No {config.label.toLowerCase()} yet.</p>
          <Link to={`/admin/${collection}/new`} className="button button--secondary">
            Add your first {config.singular}
          </Link>
        </div>
      ) : config.groupBy ? (
        groups.map((g) => {
          const subset = rows.filter((r) => r[config.groupBy.field] === g.id);
          return (
            <section key={g.id} className="group">
              <h2>{g[config.groupBy.labelField]}</h2>
              {subset.length ? <ReorderList {...listProps} rows={subset} onReorder={reorder} /> : <p className="hint">No skills in this category.</p>}
            </section>
          );
        })
      ) : (
        <ReorderList {...listProps} rows={rows} onReorder={reorder} />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete “${pendingDelete?.[config.titleField] || ''}”?`}
        body="This can’t be undone. To keep it but take it off the site, hide it instead."
        confirmLabel={`Delete ${config.singular}`}
        onConfirm={remove}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
