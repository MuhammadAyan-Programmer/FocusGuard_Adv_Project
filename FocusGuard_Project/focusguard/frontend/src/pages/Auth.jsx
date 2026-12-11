import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Auth({ mode }) {
  const signup = mode === 'signup';
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (signup && f.password.length < 6) return setError('Password must be at least 6 characters');
    try {
      const d = await api('/auth/' + mode, 'POST', f);
      localStorage.setItem('token', d.token); localStorage.setItem('user', JSON.stringify(d.user));
      nav('/');
    } catch (err) { setError(err.message); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="auth">
      <form className="panel" onSubmit={submit}>
        <h1 className="logo">FocusGuard</h1>
        <p className="muted">{signup ? 'Create an account to start taking back your time.' : 'Log in to see how your week is going.'}</p>
        {signup && <label>Name<input value={f.name} onChange={set('name')} required /></label>}
        <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
        <label>Password<input type="password" value={f.password} onChange={set('password')} required /></label>
        {error && <p className="error">{error}</p>}
        <button>{signup ? 'Create account' : 'Log in'}</button>
        <p className="muted">{signup ? <>Have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}</p>
      </form>
    </div>
  );
}
