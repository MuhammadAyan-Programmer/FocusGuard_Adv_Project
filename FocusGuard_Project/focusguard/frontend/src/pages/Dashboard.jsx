import { useEffect, useState } from 'react';
import { api } from '../api.js';

const hm = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;
export default function Dashboard() {
  const [d, setD] = useState(null);
  const load = () => api('/dashboard').then(setD);
  useEffect(() => { load(); }, []);
  if (!d) return <p className="muted">Loading…</p>;
  const max = Math.max(60, ...d.week.map((w) => w.minutes));
  const readAll = async () => { await api('/notifications/read', 'PATCH'); load(); };
  return (
    <>
      <h2>Today you’ve spent {hm(d.todayMinutes)} on your phone</h2>
      <div className="grid">
        <section className="panel">
          <h3>Last 7 days</h3>
          <div className="bars">
            {d.week.map((w) => (
              <div key={w.date} title={`${w.minutes} min`}>
                <span style={{ height: `${(w.minutes / max) * 100}%` }} />
                <small>{new Date(w.date).toLocaleDateString('en', { weekday: 'short' })}</small>
              </div>
            ))}
          </div>
        </section>
        <section className={`panel risk ${d.report?.riskLevel || ''}`}>
          <h3>AI addiction risk</h3>
          {d.report ? <><p className="score">{d.report.riskScore}<small>/100</small></p><p>{d.report.riskLevel} risk</p><p className="muted">{d.report.tips?.[0]}</p></>
            : <p className="muted">No report yet. It runs every night, or run it now from AI coach &amp; reports.</p>}
        </section>
        <section className="panel">
          <h3>Top apps this week</h3>
          {d.topApps.length ? d.topApps.map((a) => <p key={a.name} className="row"><span>{a.name}</span><b>{hm(a.minutes)}</b></p>)
            : <p className="muted">Add your first screen time entry to see your top apps.</p>}
        </section>
        <section className="panel">
          <h3>Alerts <button className="link" onClick={readAll}>Mark all read</button></h3>
          {d.notifications.length ? d.notifications.map((n) => <p key={n._id} className={`note ${n.type} ${n.isRead ? 'read' : ''}`}>{n.message}</p>)
            : <p className="muted">No alerts. Nice.</p>}
        </section>
      </div>
    </>
  );
}
