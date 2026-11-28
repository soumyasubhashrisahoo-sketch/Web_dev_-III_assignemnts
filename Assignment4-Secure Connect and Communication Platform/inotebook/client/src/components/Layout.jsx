import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const PAPERS = ['blank', 'dot', 'grid'];

export default function Layout() {
  const { user, logout } = useAuth();
  // Paper style (blank / dot / grid) is remembered between visits
  const [paper, setPaper] = useState(() => localStorage.getItem('paper') || 'dot');
  const choosePaper = (p) => { setPaper(p); localStorage.setItem('paper', p); };

  return (
    <div className="desk">
      <div className="planner">
        <div className="frame-top">
          <span className="brand">Secure Connect</span>
          <div className="me">
            <span className="avatar" aria-hidden="true">{user.username[0].toUpperCase()}</span>
            <span>{user.username}</span>
            <span className={`role role-${user.role}`}>{user.role}</span>
            <button className="btn ghost-light" onClick={logout}>Sign out</button>
          </div>
        </div>

        <div className={`page paper-${paper}`}>
          <div className="title-box">{user.username}'s secure planner</div>
          <Outlet />
        </div>

        {/* Paper style tabs on the right edge */}
        <div className="tabs-side" role="group" aria-label="Paper style">
          {PAPERS.map((p) => (
            <button key={p} className={paper === p ? 'stab on' : 'stab'} aria-pressed={paper === p} onClick={() => choosePaper(p)}>
              {p}
            </button>
          ))}
        </div>

        {/* Page navigation along the bottom */}
        <nav className="tabs-bottom" aria-label="Main">
          <NavLink to="/notes" className="tab">Notes</NavLink>
          <NavLink to="/chat" className="tab">Chat</NavLink>
          {user.role === 'admin' && <NavLink to="/admin" className="tab">Admin</NavLink>}
        </nav>
      </div>
    </div>
  );
}
