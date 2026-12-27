
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

// All user categories use the existing Admin API endpoints.
const sources = {
  users: ['/admin/users', 'users'],
  students: ['/admin/students', 'students'],
  recruiters: ['/admin/recruiters', 'recruiters'],
  pending: ['/admin/pending-recruiters', 'recruiters'],
  admins: ['/admin/users', 'users']
};

export default function Users({ kind, title }) {
  const { user: me } = useAuth();

  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [detail, setDetail] = useState(null);
  const [busy, setBusy] = useState('');

  const [path, key] = sources[kind];

  const load = async () => {
    try {
      const { data } = await API.get(path);

      setRows(
        kind === 'admins'
          ? data[key].filter((u) => u.role === 'Admin')
          : data[key]
      );
    } catch (e) {
      toast.error(errorText(e));
      setRows([]);
    }
  };

  useEffect(() => {
    setRows(null);
    setOpen(null);
    setDetail(null);
    setQ('');
    load();
  }, [kind]);

  // Block, unblock, approve, reject, or delete an account.
  const act = async (u, method, url, ok) => {
    if (
      method === 'delete' &&
      !window.confirm(`Delete ${u.name}? This cannot be undone.`)
    ) {
      return;
    }

    setBusy(u._id);

    try {
      const { data } = await API[method](url);

      toast.success(data.message || ok);
      setOpen(null);
      setDetail(null);

      await load();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy('');
    }
  };

  // View account details.
  const view = async (u) => {
    if (open === u._id) {
      setOpen(null);
      setDetail(null);
      return;
    }

    setOpen(u._id);
    setDetail(null);

    try {
      const { data } = await API.get(`/admin/users/${u._id}`);
      setDetail(data.user);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  if (!rows) {
    return (
      <div className="flex min-h-[180px] items-center justify-center">
        <p className="text-sm text-slate-500">Loading accounts...</p>
      </div>
    );
  }

  const shown = rows.filter((u) =>
    `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="min-w-0 space-y-5">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
          {title}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View and manage platform accounts.
        </p>
      </div>

      {/* Search and Count */}
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <input
            type="search"
            className="input"
            placeholder="Search by name or email..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <p className="text-sm text-slate-500">
          Showing {shown.length} of {rows.length} accounts
        </p>
      </div>

      {/* Empty State */}
      {!shown.length && (
        <div className="panel p-6 text-center">
          <p className="font-medium text-slate-700">
            No accounts found.
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Try changing your search.
          </p>
        </div>
      )}

      {/* Account Cards */}
      <div className="space-y-4">
        {shown.map((u) => {
          const self = u._id === me?.id || u._id === me?._id;
          const isBusy = busy === u._id;

          return (
            <article
              key={u._id}
              className="panel min-w-0 space-y-4 p-4 sm:p-5"
            >

              {/* Account Information */}
              <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                <div className="min-w-0">
                  <p className="break-words font-bold text-slate-800">
                    {u.name}
                    {u.isSuperAdmin ? ' (Super Admin)' : ''}
                  </p>

                  <p className="mt-1 break-all text-sm text-slate-600">
                    {u.email}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                      {u.role}
                    </span>

                    {u.role === 'Recruiter' && (
                      <span className="rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-700">
                        {u.approvalStatus || 'Pending'}
                      </span>
                    )}

                    {u.isBlocked && (
                      <span className="rounded-full bg-red-50 px-3 py-1 font-medium text-red-700">
                        Blocked
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 sm:w-auto"
                  onClick={() => view(u)}
                >
                  {open === u._id ? 'Hide Details' : 'View Details'}
                </button>
              </div>

              {/* Account Actions */}
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">

                {u.role === 'Recruiter' &&
                  u.approvalStatus !== 'Approved' && (
                    <button
                      type="button"
                      className="rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50 disabled:opacity-50"
                      disabled={isBusy}
                      onClick={() =>
                        act(
                          u,
                          'put',
                          `/admin/recruiters/${u._id}/approve`,
                          'Recruiter approved'
                        )
                      }
                    >
                      Approve
                    </button>
                  )}

                {u.role === 'Recruiter' &&
                  u.approvalStatus !== 'Rejected' && (
                    <button
                      type="button"
                      className="rounded-lg border border-amber-200 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                      disabled={isBusy}
                      onClick={() =>
                        act(
                          u,
                          'put',
                          `/admin/recruiters/${u._id}/reject`,
                          'Recruiter rejected'
                        )
                      }
                    >
                      Reject
                    </button>
                  )}

                {u.role !== 'Admin' && (
                  u.isBlocked ? (
                    <button
                      type="button"
                      className="rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50 disabled:opacity-50"
                      disabled={isBusy}
                      onClick={() =>
                        act(
                          u,
                          'put',
                          `/admin/users/${u._id}/unblock`,
                          'User unblocked'
                        )
                      }
                    >
                      Unblock
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      disabled={isBusy}
                      onClick={() =>
                        act(
                          u,
                          'put',
                          `/admin/users/${u._id}/block`,
                          'User blocked'
                        )
                      }
                    >
                      Block
                    </button>
                  )
                )}

                {!self && !u.isSuperAdmin && (
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                    disabled={isBusy}
                    onClick={() =>
                      act(
                        u,
                        'delete',
                        `/admin/users/${u._id}`,
                        'User deleted'
                      )
                    }
                  >
                    Delete
                  </button>
                )}

                {isBusy && (
                  <span className="self-center text-xs text-slate-500">
                    Processing...
                  </span>
                )}
              </div>

              {/* Expanded Account Details */}
              {open === u._id && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <h3 className="mb-3 font-semibold text-slate-800">
                    Account Details
                  </h3>

                  {detail ? (
                    <dl className="grid min-w-0 grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <div className="min-w-0">
                        <dt className="text-xs text-slate-500">User ID</dt>
                        <dd className="break-all text-slate-700">
                          {detail._id}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-xs text-slate-500">Role</dt>
                        <dd className="text-slate-700">{detail.role}</dd>
                      </div>

                      <div className="min-w-0">
                        <dt className="text-xs text-slate-500">Email</dt>
                        <dd className="break-all text-slate-700">
                          {detail.email}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-xs text-slate-500">Joined</dt>
                        <dd className="text-slate-700">
                          {detail.createdAt
                            ? new Date(detail.createdAt).toLocaleString()
                            : 'Not available'}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-xs text-slate-500">Blocked</dt>
                        <dd className="text-slate-700">
                          {detail.isBlocked ? 'Yes' : 'No'}
                        </dd>
                      </div>

                      {detail.role === 'Recruiter' && (
                        <div>
                          <dt className="text-xs text-slate-500">
                            Approval Status
                          </dt>
                          <dd className="text-slate-700">
                            {detail.approvalStatus || 'Pending'}
                          </dd>
                        </div>
                      )}
                    </dl>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Loading account details...
                    </p>
                  )}
                </div>
              )}

            </article>
          );
        })}
      </div>

    </div>
  );
}
