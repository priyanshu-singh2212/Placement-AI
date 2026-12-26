import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function RecruiterLayout() {
  const { user } = useAuth();
  const approved = user.approvalStatus === 'Approved';
  const links = [['/recruiter', 'Overview', true], ['/recruiter/company', 'Company profile'], ...(approved ? [['/recruiter/jobs', 'My jobs']] : [])];
  return (
    <div className="grid gap-6 md:grid-cols-[13rem_1fr]">
      <nav className="flex flex-wrap gap-2 md:flex-col" aria-label="Recruiter">
        {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `rounded-lg px-3 py-2 font-medium transition ${isActive ? 'bg-ink text-white' : 'hover:bg-cobalt-soft'}`}>{label}</NavLink>)}
      </nav>
      <div>
        {!approved && <p role="status" className="panel mb-4">{user.approvalStatus === 'Rejected' ? 'Your account was rejected, so you cannot post jobs. You can still update your company profile.' : 'Your account is waiting for admin approval. You can complete your company profile now; job posting unlocks after approval.'}</p>}
        <Outlet />
      </div>
    </div>
  );
}
