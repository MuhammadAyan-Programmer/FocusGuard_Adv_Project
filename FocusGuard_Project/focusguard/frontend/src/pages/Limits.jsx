import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Limits() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ appName: '', dailyLimit: '' });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({});
  const load = () => api('/limits').then(setItems);
  useEffect(() => { load(); }, []);
  const save = async (e) => {
    e.preventDefault();
    try {
      const body = { ...form, dailyLimit: Number(form.dailyLimit) };
      editId ? await api('/limits/' + editId, 'PUT', body) : await api('/limits', 'POST', body);
      setMsg({ ok: editId ? 'Limit updated' : 'Limit added' }); setForm({ appName: '', dailyLimit: '' }); setEditId(null); load();
    } catch (err) { setMsg({ error: err.message }); }
  };
  const del = async (id) => { if (window.confirm('Delete this limit?')) { await api('/limits/' + id, 'DELETE'); setMsg({ ok: 'Limit deleted' }); load(); } };
  return (
    <>
      <h2>App limits</h2>
      <p className="muted">You get a warning at 80% and an alert when you cross a limit. Limits marked AI were set automatically from your AI report.</p>
      <form className="panel inline" onSubmit={save}>
        <label>App<input value={form.appName} onChange={(e) => setForm({ ...form, appName: e.target.value })} required /></label>
        <label>Minutes per day<input type="number" min="1" value={form.dailyLimit} onChange={(e) => setForm({ ...form, dailyLimit: e.target.value })} required /></label>
        <button>{editId ? 'Save changes' : 'Add limit'}</button>
      </form>
      {msg.ok && <p className="ok">{msg.ok}</p>}{msg.error && <p className="error">{msg.error}</p>}
      <div className="cards">
        {items.map((l) => (
          <div key={l._id} className="panel">
            <h3>{l.appName} {l.setByAI && <span className="tag">AI</span>}</h3>
            <p className="score">{l.dailyLimit}<small> min/day</small></p>
            <button className="link" onClick={() => { setEditId(l._id); setForm({ appName: l.appName, dailyLimit: l.dailyLimit }); }}>Edit</button>
            <button className="link danger" onClick={() => del(l._id)}>Delete</button>
          </div>
        ))}
      </div>
      {!items.length && <p className="muted">No limits yet. Add one for the app you use most.</p>}
    </>
  );
}
