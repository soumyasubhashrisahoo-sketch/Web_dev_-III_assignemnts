import { useEffect, useState } from 'react';
import { api } from '../api.js';

const empty = { title: '', content: '' };
const COLORS = ['yellow', 'sky', 'navy', 'blush', 'mint'];

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () =>
    api('/notes').then(setNotes).catch((e) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        const updated = await api(`/notes/${editing}`, { method: 'PUT', body: form });
        setNotes(notes.map((n) => (n._id === editing ? updated : n)));
      } else {
        const created = await api('/notes', { method: 'POST', body: form });
        setNotes([...notes, created]);
      }
      setForm(empty);
      setEditing(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this note? This cannot be undone.')) return;
    try {
      await api(`/notes/${id}`, { method: 'DELETE' });
      setNotes(notes.filter((n) => n._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const edit = (n) => {
    setEditing(n._id);
    setForm({ title: n.title, content: n.content });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="notes-layout">
      <form className="sticker sky composer" onSubmit={save}>
        <div className="chrome"><i /><i /><i /></div>
        <h2 className="hand">{editing ? 'Edit this note' : 'Today I will write…'}</h2>
        <input className="pill-input" placeholder="Title" value={form.title}
               onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea className="pill-input" placeholder="What is on your mind?" rows={5} value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })} required />
        <div className="row">
          <button className="btn primary">{editing ? 'Save changes' : 'Add note'}</button>
          {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}
        </div>
        {error && <p className="msg err" role="alert">{error}</p>}
        <p className="fine">Only you can read your notes. Every request is checked against your token.</p>
      </form>

      <section>
        {loading ? <p className="muted">Loading notes…</p> : notes.length === 0 ? (
          <div className="sticker white empty">
            <h3 className="hand">No notes yet</h3>
            <p>Add your first note on the left. It will be saved to your account.</p>
          </div>
        ) : (
          <ul className="notes">
            {notes.map((n, i) => (
              <li key={n._id} className={`sticker ${COLORS[i % COLORS.length]} note ${editing === n._id ? 'editing' : ''}`}>
                <h3 className="hand">{n.title}</h3>
                <p>{n.content}</p>
                <footer>
                  <time dateTime={n.updatedAt}>{new Date(n.updatedAt).toLocaleString()}</time>
                  <span>
                    <button className="link" onClick={() => edit(n)}>Edit</button>
                    <button className="link" onClick={() => remove(n._id)}>Delete</button>
                  </span>
                </footer>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
