import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    api('/admin/users').then(setUsers).catch((e) => setError(e.message));
    api('/admin/activity').then(setActivity).catch((e) => setError(e.message));
  };
  useEffect(() => { load(); }, []);

  async function remove(u) {
    if (!window.confirm(`Delete ${u.username}? Their account will be removed.`)) return;
    try {
      await api(`/admin/users/${u._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <header className="page-head">
        <h1 className="hand">Admin</h1>
        <p>Visible only to the admin role. The server checks your role on every call.</p>
      </header>
      {error && <p className="msg err" role="alert">{error}</p>}

      <div className="admin-grid">
        <section className="sticker white">
          <h2 className="hand">Users ({users.length})</h2>
          <table>
            <thead><tr><th>Username</th><th>Email</th><th>Role</th><th /></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.username}</td><td>{u.email}</td>
                  <td><span className={`role role-${u.role}`}>{u.role}</span></td>
                  <td>{u.role !== 'admin' && <button className="link danger" onClick={() => remove(u)}>Delete</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="sticker yellow">
          <h2 className="hand">Live activity <button className="link" onClick={load}>Refresh</button></h2>
          <p className="muted">Recorded by the server's EventEmitter listeners.</p>
          <ul className="feed">
            {activity.length === 0 && <li className="muted">Nothing yet.</li>}
            {activity.map((a, i) => (
              <li key={i}><span>{a.detail}</span><time>{new Date(a.at).toLocaleTimeString()}</time></li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
