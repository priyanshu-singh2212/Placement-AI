
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/student', label: 'Overview', icon: '🏠', color: 'blue', end: true },
  { to: '/student/profile', label: 'Profile & resume', icon: '👤', color: 'purple' },
  { to: '/student/jobs', label: 'Browse jobs', icon: '💼', color: 'teal' },
  { to: '/student/applications', label: 'My applications', icon: '📋', color: 'orange' },
  { to: '/student/recommendations', label: 'Recommended jobs', icon: '🎯', color: 'green' },
  { to: '/student/analysis', label: 'Resume analysis', icon: '📄', color: 'pink' },
  { to: '/student/questions', label: 'Interview questions', icon: '💡', color: 'indigo' },
  { to: '/student/mock', label: 'Mock interview', icon: '🎤', color: 'amber' },
];

const colors = {
  blue: {
    inactive: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
    active: 'bg-blue-600 text-white shadow-lg shadow-blue-200',
    icon: 'bg-blue-100 text-blue-700',
  },
  purple: {
    inactive: 'bg-purple-50 text-purple-700 hover:bg-purple-100',
    active: 'bg-purple-600 text-white shadow-lg shadow-purple-200',
    icon: 'bg-purple-100 text-purple-700',
  },
  teal: {
    inactive: 'bg-teal-50 text-teal-700 hover:bg-teal-100',
    active: 'bg-teal-600 text-white shadow-lg shadow-teal-200',
    icon: 'bg-teal-100 text-teal-700',
  },
  orange: {
    inactive: 'bg-orange-50 text-orange-700 hover:bg-orange-100',
    active: 'bg-orange-500 text-white shadow-lg shadow-orange-200',
    icon: 'bg-orange-100 text-orange-700',
  },
  green: {
    inactive: 'bg-green-50 text-green-700 hover:bg-green-100',
    active: 'bg-green-600 text-white shadow-lg shadow-green-200',
    icon: 'bg-green-100 text-green-700',
  },
  pink: {
    inactive: 'bg-pink-50 text-pink-700 hover:bg-pink-100',
    active: 'bg-pink-600 text-white shadow-lg shadow-pink-200',
    icon: 'bg-pink-100 text-pink-700',
  },
  indigo: {
    inactive: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100',
    active: 'bg-indigo-600 text-white shadow-lg shadow-indigo-200',
    icon: 'bg-indigo-100 text-indigo-700',
  },
  amber: {
    inactive: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
    active: 'bg-amber-500 text-white shadow-lg shadow-amber-200',
    icon: 'bg-amber-100 text-amber-700',
  },
};

export default function StudentLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">

      {/* Mobile Header */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-sm lg:hidden">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Placement.AI
          </p>
          <h2 className="text-lg font-extrabold text-slate-800">
            Student Workspace
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-2xl text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Student Sidebar */}
      <aside
        className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 lg:sticky lg:top-4 lg:block ${
          menuOpen ? 'block' : 'hidden'
        }`}
      >
        {/* Sidebar Branding */}
        <div className="mb-5 hidden rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white lg:block">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
            Placement.AI
          </p>
          <h2 className="mt-2 text-xl font-extrabold">
            Student Workspace
          </h2>
          <p className="mt-1 text-xs text-blue-100">
            Your career journey starts here.
          </p>
        </div>

        <p className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Dashboard Menu
        </p>

        <nav
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-col"
          aria-label="Student"
        >
          {links.map(({ to, label, icon, color, end }) => {
            const style = colors[color];

            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `group flex min-w-0 items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-sm font-semibold transition-all duration-200 hover:shadow-sm ${
                    isActive ? style.active : style.inactive
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg ${
                        isActive ? 'bg-white/20' : style.icon
                      }`}
                    >
                      {icon}
                    </span>

                    <span className="min-w-0 flex-1 leading-5">
                      {label}
                    </span>

                    {isActive && (
                      <span className="shrink-0 text-white" aria-hidden="true">
                        ●
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-6 hidden rounded-xl border border-blue-100 bg-blue-50 p-3 sm:block">
          <p className="text-sm font-bold text-blue-900">
            🚀 Keep growing!
          </p>
          <p className="mt-1 text-xs leading-5 text-blue-700">
            Improve your skills, prepare for interviews and discover new opportunities.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 w-full">
        <Outlet />
      </main>
    </div>
  );
}
