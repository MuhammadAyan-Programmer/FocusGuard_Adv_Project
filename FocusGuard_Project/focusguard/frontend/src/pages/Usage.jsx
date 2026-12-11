import { useEffect, useState } from 'react';
import { api, todayStr } from '../api.js';

const empty = { appName: '', minutes: '', date: todayStr(), notes: '' };
const CATS = ['Social Media', 'Gaming', 'Entertainment', 'Communication', 'Study', 'Productivity', 'Other'];

export default function Usage() {
  const [data, setData] = useState({ items: [], pages: 1 });
  const [q, setQ] = useState({ search: '', category: '', page: 1 });
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({});
  const load = () => api(`/usage?${new URLSearchParams(q)}`).then(setData).catch((e) => setMsg({ error: e.message }));
  useEffect(() => { load(); }, [q]);

  const save = async (e) => {
    e.preventDefault();
    try {
      const body = { ...form, minutes: Number(form.minutes) };
      if (editId) { await api('/usage/' + editId, 'PUT', body); setMsg({ ok: 'Entry updated' }); }
      else { const r = await api('/usage', 'POST', body); setMsg({ ok: `Entry added (AI category: ${r.entry.category})`, alert: r.alert }); }
      setForm(empty); setEditId(null); load();
    } catch (err) { setMsg({ error: err.message }); }
  };
  const edit = (i) => { setEditId(i._id); setForm({ appName: i.appName, minutes: i.minutes, date: i.date, notes: i.notes || '' }); };
  const del = async (id) => { if (window.confirm('Delete this entry?')) { await api('/usage/' + id, 'DELETE'); setMsg({ ok: 'Entry deleted' }); load(); } };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h2>Screen time</h2>
      <form className="panel inline" onSubmit={save}>
        <label>App<input value={form.appName} onChange={set('appName')} placeholder="Instagram" required /></label>
        <label>Minutes<input type="number" min="1" max="1440" value={form.minutes} onChange={set('minutes')} required /></label>
        <label>Date<input type="date" value={form.date} onChange={set('date')} required /></label>
        <label>Notes<input value={form.notes} onChange={set('notes')} /></label>
        <button>{editId ? 'Save changes' : 'Add entry'}</button>
        {editId && <button type="button" className="ghost" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
      </form>
      {msg.ok && <p className="ok">{msg.ok}</p>}
      {msg.alert && <p className="note alert">{msg.alert}</p>}
      {msg.error && <p className="error">{msg.error}</p>}
      <div className="filters">
        <input placeholder="Search app" value={q.search} onChange={(e) => setQ({ ...q, search: e.target.value, page: 1 })} />
        <select value={q.category} onChange={(e) => setQ({ ...q, category: e.target.value, page: 1 })}>
          <option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>App</th><th>Category</th><th>Minutes</th><th>Notes</th><th /></tr></thead>
          <tbody>
            {data.items.map((i) => (
              <tr key={i._id}><td>{i.date}</td><td>{i.appName}</td><td>{i.category}</td><td>{i.minutes}</td><td>{i.notes}</td>
                <td><button className="link" onClick={() => edit(i)}>Edit</button><button className="link danger" onClick={() => del(i._id)}>Delete</button></td></tr>
            ))}
          </tbody>
        </table>
        {!data.items.length && <p className="muted">No entries yet. Add how long you used an app today.</p>}
      </div>
      <div className="pager">
        <button className="ghost" disabled={q.page <= 1} onClick={() => setQ({ ...q, page: q.page - 1 })}>Previous</button>
        <span>Page {q.page} of {data.pages}</span>
        <button className="ghost" disabled={q.page >= data.pages} onClick={() => setQ({ ...q, page: q.page + 1 })}>Next</button>
      </div>
    </>
  );
}
