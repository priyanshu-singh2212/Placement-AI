import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

// kind: users | students | recruiters | pending | admins. All use real /admin list endpoints.
const sources = { users: ['/admin/users', 'users'], students: ['/admin/students', 'students'], recruiters: ['/admin/recruiters', 'recruiters'], pending: ['/admin/pending-recruiters', 'recruiters'], admins: ['/admin/users', 'users'] };

export default function Users({ kind, title }) {
  const { user: me } = useAuth();
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [detail, setDetail] = useState(null);
  const [busy, setBusy] = useState('');
  const [path, key] = sources[kind];

  const load = () => API.get(path).then(({ data }) => setRows(kind === 'admins' ? data[key].filter((u) => u.role === 'Admin') : data[key])).catch((e) => { toast.error(errorText(e)); setRows([]); });
  useEffect(() => { setRows(null); setOpen(null); load(); }, [kind]);

  const act = async (u, method, url, ok) => {
    if (method === 'delete' && !window.confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    setBusy(u._id);
    try { const { data } = await API[method](url); toast.success(data.message || ok); await load(); } catch (e) { toast.error(errorText(e)); }
    setBusy('');
  };
  const view = async (u) => {
    if (open === u._id) return setOpen(null);
    setOpen(u._id); setDetail(null);
    try { setDetail((await API.get(`/admin/users/${u._id}`)).data.user); } catch (e) { toast.error(errorText(e)); }
  };

  if (!rows) return <p>Loading…</p>;
  const shown = rows.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">{title}</h1>
      <input className="input" placeholder="Search by name or email" onChange={(e) => setQ(e.target.value)} />
      {!shown.length && <p className="panel">No accounts found.</p>}
      {shown.map((u) => {
        const self = u._id === me.id || u._id === me._id;
        return (
          <article key={u._id} className="panel">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="font-bold">{u.name}{u.isSuperAdmin ? ' (Super Admin)' : ''}</p>
                <p className="text-slate-600">{u.email} · {u.role}{u.role === 'Recruiter' ? ` · ${u.approvalStatus || 'Pending'}` : ''}{u.isBlocked ? ' · Blocked' : ''}</p></div>
              <div className="flex flex-wrap gap-3">
                <button className="underline" onClick={() => view(u)}>{open === u._id ? 'Hide' : 'Details'}</button>
                {u.role === 'Recruiter' && u.approvalStatus !== 'Approved' && <button className="underline" disabled={busy === u._id} onClick={() => act(u, 'put', `/admin/recruiters/${u._id}/approve`, 'Recruiter approved')}>Approve</button>}
                {u.role === 'Recruiter' && u.approvalStatus !== 'Rejected' && <button className="underline" disabled={busy === u._id} onClick={() => act(u, 'put', `/admin/recruiters/${u._id}/reject`, 'Recruiter rejected')}>Reject</button>}
                {u.role !== 'Admin' && (u.isBlocked
                  ? <button className="underline" disabled={busy === u._id} onClick={() => act(u, 'put', `/admin/users/${u._id}/unblock`, 'User unblocked')}>Unblock</button>
                  : <button className="underline" disabled={busy === u._id} onClick={() => act(u, 'put', `/admin/users/${u._id}/block`, 'User blocked')}>Block</button>)}
                {!self && !u.isSuperAdmin && <button className="text-red-700 underline" disabled={busy === u._id} onClick={() => act(u, 'delete', `/admin/users/${u._id}`, 'User deleted')}>Delete</button>}
              </div>
            </div>
            {open === u._id && <dl className="mt-3 grid gap-1 text-slate-700 md:grid-cols-2">{detail ? <>
              <div>ID: {detail._id}</div><div>Role: {detail.role}</div><div>Email: {detail.email}</div>
              <div>Joined: {detail.createdAt && new Date(detail.createdAt).toLocaleString()}</div>
              <div>Blocked: {detail.isBlocked ? 'Yes' : 'No'}</div>{detail.role === 'Recruiter' && <div>Approval: {detail.approvalStatus || 'Pending'}</div>}</> : <div>Loading details…</div>}</dl>}
          </article>
        );
      })}
    </div>
  );
}
