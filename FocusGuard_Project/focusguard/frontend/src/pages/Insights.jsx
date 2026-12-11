import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Insights() {
  const [reports, setReports] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [chat, setChat] = useState([]);
  const [q, setQ] = useState('');
  const load = () => api('/ai/reports').then(setReports);
  useEffect(() => { load(); }, []);
  const analyze = async () => {
    setBusy(true); setError('');
    try { await api('/ai/analyze', 'POST'); load(); } catch (e) { setError(e.message); }
    setBusy(false);
  };
  const ask = async (e) => {
    e.preventDefault(); if (!q.trim()) return;
    const question = q; setQ(''); setChat((c) => [...c, { me: question }]);
    try { const r = await api('/ai/coach', 'POST', { question }); setChat((c) => [...c, { ai: r.answer }]); }
    catch (err) { setChat((c) => [...c, { ai: err.message }]); }
  };
  const latest = reports[0];
  return (
    <>
      <h2>AI coach &amp; reports</h2>
      <div className="grid">
        <section className={`panel risk ${latest?.riskLevel || ''}`}>
          <h3>Latest report <button className="link" disabled={busy} onClick={analyze}>{busy ? 'Analysing…' : 'Run AI analysis now'}</button></h3>
          {error && <p className="error">{error}</p>}
          {latest ? <>
            <p className="score">{latest.riskScore}<small>/100 · {latest.riskLevel} risk</small></p>
            <p>{latest.summary}</p>
            <ul>{latest.tips.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="muted">Suggested limits: {latest.suggestedLimits.map((s) => `${s.appName} ${s.dailyLimit} min`).join(', ')}</p>
          </> : <p className="muted">Reports are created automatically every night at 12 AM.</p>}
        </section>
        <section className="panel chat">
          <h3>Ask the AI coach</h3>
          <div className="msgs">
            {!chat.length && <p className="muted">Try “How can I use Instagram less?”</p>}
            {chat.map((m, i) => <p key={i} className={m.me ? 'me' : 'ai'}>{m.me || m.ai}</p>)}
          </div>
          <form onSubmit={ask} className="inline"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your habits" /><button>Ask</button></form>
        </section>
      </div>
      <h3>Report history</h3>
      {reports.map((r) => <p key={r._id} className="row"><span>{new Date(r.createdAt).toLocaleString()}</span><b>{r.riskScore}/100 · {r.riskLevel}</b></p>)}
    </>
  );
}
