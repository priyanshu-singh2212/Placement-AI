
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

// Shared overview for /admin and /superadmin.
// Only Super Admin gets the administrator list and invite shortcut.
export default function AdminHome({ base, superAdmin }) {
  const [d, setD] = useState(null);

  useEffect(() => {
    setD(null);

    Promise.all([
      API.get('/admin/stats'),
      superAdmin
        ? API.get('/admin/users')
        : Promise.resolve(null)
    ])
      .then(([s, u]) =>
        setD({
          s: s.data.stats,
          admins: u
            ? u.data.users.filter((x) => x.role === 'Admin')
            : []
        })
      )
      .catch((e) => {
        toast.error(errorText(e));
        setD({ error: errorText(e) });
      });
  }, [superAdmin]);

  if (!d) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <p className="text-sm text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  if (d.error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {d.error}
      </div>
    );
  }

  const { s, admins } = d;

  const cards = {
    'All users': s.users.total,
    Students: s.users.students,
    Recruiters: s.users.recruiters,
    Administrators: s.users.admins,
    'Pending recruiters': s.recruiters.pending,
    Jobs: s.jobs.total,
    Applications: s.applications.total
  };

  const shortcuts = [
    ['/pending', `Review pending recruiters (${s.recruiters.pending})`],
    ['/users', 'Manage all users'],
    ['/students', 'Manage students'],
    ['/recruiters', 'Manage recruiters'],
    ...(superAdmin
      ? [['/invite', 'Invite an administrator']]
      : [])
  ];

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">

      {/* Dashboard Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
          {superAdmin ? 'Platform overview' : 'Admin overview'}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor and manage your recruitment platform.
        </p>
      </div>

      {/* Statistics Cards */}
      <dl className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {Object.entries(cards).map(([k, v]) => (
          <div
            key={k}
            className="panel min-w-0 p-4 sm:p-5"
          >
            <dt className="break-words text-sm font-medium text-slate-600">
              {k}
            </dt>

            <dd className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
              {v}
            </dd>
          </div>
        ))}
      </dl>

      {/* Admin Shortcuts */}
      <section className="panel min-w-0 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          Shortcuts
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(([to, label]) => (
            <Link
              key={to}
              to={base + to}
              className="flex min-h-12 items-center rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      {/* Super Admin Administrator List */}
      {superAdmin && (
        <section className="panel min-w-0 p-4 sm:p-6">
          <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
            Administrators
          </h2>

          {admins.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No administrators found.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200">
              {admins.map((a) => (
                <li
                  key={a._id}
                  className="flex min-w-0 flex-col gap-1 py-3 text-sm sm:gap-2"
                >
                  <p className="break-words font-semibold text-slate-800">
                    {a.name}
                  </p>

                  <p className="break-all text-slate-600">
                    {a.email}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="rounded-full bg-slate-100 px-2 py-1">
                      {a.isSuperAdmin ? 'Super Admin' : 'Admin'}
                    </span>

                    {a.createdAt && (
                      <span>
                        Joined {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

    </div>
  );
}
