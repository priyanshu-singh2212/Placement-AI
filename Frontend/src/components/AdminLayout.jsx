import { NavLink, Outlet } from 'react-router-dom';
export default function AdminLayout({ base, superAdmin }) {
  const links = [['', 'Overview', true], ['/users', 'All users'], ['/students', 'Students'], ['/recruiters', 'Recruiters'], ['/pending', 'Pending recruiters'],
    ...(superAdmin ? [['/admins', 'Administrators'], ['/invite', 'Invite admin']] : [])];
  return (
    <div className="grid gap-6 md:grid-cols-[13rem_1fr]">
      <nav className="flex flex-wrap gap-2 md:flex-col" aria-label={superAdmin ? 'Super Admin' : 'Admin'}>
        {links.map(([to, label, end]) => <NavLink key={to} to={base + to} end={end} className={({ isActive }) => `rounded-lg px-3 py-2 font-medium transition ${isActive ? 'bg-ink text-white' : 'hover:bg-cobalt-soft'}`}>{label}</NavLink>)}
      </nav>
      <div><Outlet /></div>
    </div>
  );
}
