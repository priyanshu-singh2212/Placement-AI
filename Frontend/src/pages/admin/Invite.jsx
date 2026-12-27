
import { useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

export default function Invite() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  // Holds invitations created during this session only.
  const [made, setMade] = useState([]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      const { data } = await API.post('/admin/invite-admin', { email });

      setMade((prev) => [data.invitation, ...prev]);
      setEmail('');
      toast.success(data.message);
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const copy = (link) => {
    navigator.clipboard.writeText(link).then(
      () => toast.success('Link copied'),
      () => toast.error('Copy failed. Select the link and copy it manually.')
    );
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">

      {/* Invitation Form */}
      <form
        onSubmit={submit}
        className="panel w-full max-w-2xl space-y-4 p-4 sm:p-6"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Invite an administrator
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Create an invitation link for a new administrator.
          </p>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Email address

          <input
            type="email"
            required
            autoComplete="email"
            placeholder="admin@example.com"
            className="input mt-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <button
          type="submit"
          className="btn w-full sm:w-auto"
          disabled={busy}
        >
          {busy ? 'Creating...' : 'Create invitation'}
        </button>
      </form>

      {/* Important Information */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-800 sm:p-5">
        <p className="font-semibold">
          Important information
        </p>

        <p className="mt-2">
          The backend does not email invitations. Copy each link and
          send it yourself. Invitations created earlier cannot be
          listed or cancelled because the backend has no route for that.
        </p>
      </div>

      {/* Created Invitations */}
      {made.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
            Invitations created in this session
          </h2>

          {made.map((m) => (
            <div
              key={m.invitationLink}
              className="panel min-w-0 space-y-3 p-4 sm:p-5"
            >
              <div className="min-w-0">
                <p className="break-words font-semibold text-slate-800">
                  {m.email}
                </p>

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Expires: {new Date(m.expiresAt).toLocaleString()}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="break-all text-sm text-slate-700">
                  {m.invitationLink}
                </p>
              </div>

              <button
                type="button"
                className="btn w-full sm:w-auto"
                onClick={() => copy(m.invitationLink)}
              >
                Copy invitation link
              </button>
            </div>
          ))}
        </section>
      )}

    </div>
  );
}
