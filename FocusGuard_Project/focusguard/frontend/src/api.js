// All requests go through the Express REST API (never directly to MongoDB)
export async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (localStorage.getItem('token') || '') },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && localStorage.getItem('token')) { localStorage.clear(); location.href = '/login'; }
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
export const todayStr = () => new Date().toISOString().slice(0, 10);
