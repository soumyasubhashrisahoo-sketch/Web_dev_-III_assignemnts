import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        navigate('/notes');
      } else {
        await signup(form.username, form.email, form.password);
        setNotice('Account created. Sign in to continue.');
        navigate('/login');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="desk">
      <div className="planner">
        <div className="frame-top"><span className="brand">Secure Connect</span></div>
        <div className="page paper-dot">
          <div className="title-box">Notes, chat and ideas. Private to you.</div>

          <div className="auth-grid">
            <section className="auth-art" aria-hidden="true">
              <div className="sticker yellow">
                <div className="chrome"><i /><i /><i /></div>
                <p className="hand big">Every request carries its own proof.</p>
              </div>
              <div className="label-navy">I got this.</div>
              <div className="sticker player">
                <div className="jwt">
                  <span className="seg h">eyJhbGciOiJIUzI1NiJ9</span>.
                  <span className="seg p">eyJ1c2VyIjoidmljdG9yIn0</span>.
                  <span className="seg s">Zk3q9xT2Lw8n</span>
                </div>
                <ul className="jwt-key">
                  <li><i className="dot h" />Header: how it is signed</li>
                  <li><i className="dot p" />Payload: who you are and your role</li>
                  <li><i className="dot s" />Signature: proof it was not changed</li>
                </ul>
              </div>
            </section>

            <form className="sticker sky auth-form" onSubmit={submit}>
              <div className="chrome"><i /><i /><i /></div>
              <h1 className="hand">{isLogin ? 'Sign in' : 'Create your account'}</h1>
              {!isLogin && (
                <label>Username
                  <input value={form.username} onChange={set('username')} minLength={3} required autoComplete="username" />
                </label>
              )}
              <label>Email
                <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
              </label>
              <label>Password
                <input type="password" value={form.password} onChange={set('password')} minLength={6} required
                       autoComplete={isLogin ? 'current-password' : 'new-password'} />
                {!isLogin && <small>At least 6 characters. It is hashed before it is stored.</small>}
              </label>
              {notice && <p className="msg ok" role="status">{notice}</p>}
              {error && <p className="msg err" role="alert">{error}</p>}
              <button className="btn primary" disabled={busy}>
                {busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
              </button>
              <p className="switch">
                {isLogin ? 'New here? ' : 'Already registered? '}
                <Link to={isLogin ? '/signup' : '/login'}>{isLogin ? 'Create an account' : 'Sign in'}</Link>
              </p>
            </form>
          </div>
        </div>
        <nav className="tabs-bottom" aria-label="Account">
          <Link to="/login" className={isLogin ? 'tab active' : 'tab'}>Sign in</Link>
          <Link to="/signup" className={!isLogin ? 'tab active' : 'tab'}>Sign up</Link>
        </nav>
      </div>
    </div>
  );
}
