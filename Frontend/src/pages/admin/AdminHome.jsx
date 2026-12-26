import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

// Shared overview for /admin and /superadmin. Only the Super Admin also gets the administrator list and invite shortcut.
export default function AdminHome({ base, superAdmin }) {
  const [d, setD] = useState(null);
  useEffect(() => {
    setD(null);
    Promise.all([API.get('/admin/stats'), superAdmin ? API.get('/admin/users') : Promise.resolve(null)])
      .then(([s, u]) => setD({ s: s.data.stats, admins: u ? u.data.users.filter((x) => x.role === 'Admin') : [] }))
      .catch((e) => { toast.error(errorText(e)); setD({ error: errorText(e) }); });
  }, [superAdmin]);
  if (!d) return <p>Loading…</p>;
  if (d.error) return <p role="alert" className="text-red-700">{d.error}</p>;
  const { s, admins } = d;
  const cards = { 'All users': s.users.total, Students: s.users.students, Recruiters: s.users.recruiters, Administrators: s.users.admins, 'Pending recruiters': s.recruiters.pending, Jobs: s.jobs.total, Applications: s.applications.total };
  const shortcuts = [['/pending', `Review pending recruiters (${s.recruiters.pending})`], ['/users', 'Manage all users'], ['/students', 'Manage students'], ['/recruiters', 'Manage recruiters'], ...(superAdmin ? [['/invite', 'Invite an administrator']] : [])];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{superAdmin ? 'Platform overview' : 'Admin overview'}</h1>
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">{Object.entries(cards).map(([k, v]) => <div key={k} className="panel"><dt className="text-slate-600">{k}</dt><dd className="text-3xl font-bold">{v}</dd></div>)}</dl>
      <section className="panel"><h2 className="text-lg font-bold">Shortcuts</h2>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">{shortcuts.map(([to, label]) => <li key={to}><Link className="underline" to={base + to}>{label}</Link></li>)}</ul></section>
      {superAdmin && <section className="panel"><h2 className="text-lg font-bold">Administrators</h2>
        <ul className="mt-2 divide-y">{admins.map((a) => <li key={a._id} className="py-2">{a.name} · {a.email} · {a.isSuperAdmin ? 'Super Admin' : 'Admin'}{a.createdAt ? ` · joined ${new Date(a.createdAt).toLocaleDateString()}` : ''}</li>)}</ul></section>}
    </div>
  );
}
