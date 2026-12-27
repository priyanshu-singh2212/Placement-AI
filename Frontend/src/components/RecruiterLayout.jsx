
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RecruiterLayout() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const approved = user.approvalStatus === 'Approved';

  const links = [
    ['/recruiter', 'Overview', true],
    ['/recruiter/company', 'Company profile'],
    ...(approved ? [['/recruiter/jobs', 'My jobs']] : [])
  ];

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 text-sm font-medium transition ${
      isActive
        ? 'bg-ink text-white'
        : 'text-slate-700 hover:bg-cobalt-soft'
    }`;

  return (
    <div className="min-w-0">
      {/* Mobile header */}
      <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:hidden">
        <span className="font-semibold text-ink">Recruiter Menu</span>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      <div className="grid min-w-0 gap-5 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-6">
        {/* Navigation */}
        <nav
          aria-label="Recruiter"
          className={`${
            menuOpen ? 'flex' : 'hidden'
          } flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:flex`}
        >
          {links.map(([to, label, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMenuOpen(false)}
              className={linkClass}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Page content */}
        <main className="min-w-0">
          {!approved && (
            <p
              role="status"
              className="panel mb-4 text-sm leading-6"
            >
              {user.approvalStatus === 'Rejected'
                ? 'Your account was rejected, so you cannot post jobs. You can still update your company profile.'
                : 'Your account is waiting for admin approval. You can complete your company profile now; job posting unlocks after approval.'}
            </p>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
}
