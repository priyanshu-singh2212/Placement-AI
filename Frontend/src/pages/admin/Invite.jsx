import { useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';
export default function Invite() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState([]); // the backend has no "list invitations" route, so this only holds invitations created in this session
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const { data } = await API.post('/admin/invite-admin', { email }); setMade([data.invitation, ...made]); setEmail(''); toast.success(data.message); }
    catch (err) { toast.error(errorText(err)); }
    setBusy(false);
  };
  const copy = (link) => navigator.clipboard.writeText(link).then(() => toast.success('Link copied'), () => toast.error('Copy failed. Select the link and copy it manually.'));
  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="panel space-y-3">
        <h1 className="text-xl font-bold">Invite an administrator</h1>
        <label className="block">Email address<input type="email" required className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create invitation'}</button>
      </form>
      <p className="text-slate-600">The backend does not email invitations. Copy each link and send it yourself. Invitations created earlier cannot be listed or cancelled because the backend has no route for that.</p>
      {made.map((m) => (
        <div key={m.invitationLink} className="panel space-y-1"><p className="font-medium">{m.email} · expires {new Date(m.expiresAt).toLocaleString()}</p>
          <p className="break-all">{m.invitationLink}</p><button className="underline" onClick={() => copy(m.invitationLink)}>Copy link</button></div>))}
    </div>
  );
}
