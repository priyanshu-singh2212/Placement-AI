import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { errorText } from '../services/api';
import { useAuth, homeFor } from '../context/AuthContext';

const modes = {
  login: {
    title: 'Log in',
    url: '/auth/login',
    fields: ['email', 'password'],
  },
  register: {
    title: 'Register as student',
    url: '/auth/register',
    fields: ['name', 'email', 'password'],
  },
  invite: {
    title: 'Create admin account',
    url: '/auth/accept-admin-invitation',
    fields: ['name', 'password'],
  },
};

const recruiterFields = [
  { name: 'name', label: 'Your Name', type: 'text', required: true },
  { name: 'email', label: 'Email Address', type: 'email', required: true },
  { name: 'password', label: 'Password', type: 'password', required: true },
  { name: 'companyName', label: 'Company Name', type: 'text', required: true },
  { name: 'companyDescription', label: 'Company Description', type: 'textarea' },
  { name: 'companyWebsite', label: 'Company Website', type: 'url' },
  { name: 'industry', label: 'Industry', type: 'text' },
  { name: 'companyLocation', label: 'Company Location', type: 'text' },
  { name: 'designation', label: 'Your Designation', type: 'text' },
  { name: 'phone', label: 'Phone Number', type: 'tel' },
  { name: 'linkedin', label: 'LinkedIn Profile', type: 'url' },
];

export default function AuthForm({ mode }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, save } = useAuth();

  const isRecruiter = mode === 'register' && params.get('type') === 'recruiter';
  const config = modes[mode];

  const [values, setValues] = useState({});
  const [companySize, setCompanySize] = useState('');
  const [busy, setBusy] = useState(false);

  if (!config) {
    return <Navigate to="/" replace />;
  }

  if (user) {
    return <Navigate to={homeFor(user)} replace />;
  }

  const updateValue = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      if (isRecruiter) {
        const body = {
          ...values,
          companySize,
        };

        const { data } = await API.post('/auth/register-recruiter', body);

        toast.success(
          data.message || 'Recruiter registration submitted. Awaiting admin approval.'
        );

        navigate('/login', { replace: true });
        return;
      }

      const body =
        mode === 'invite'
          ? { ...values, token: params.get('token') || '' }
          : values;

      const { data } = await API.post(config.url, body);

      save(data);
      toast.success(data.message || 'Success!');

    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="panel mx-auto mt-6 mb-10 max-w-md space-y-5"
    >
      <h1 className="font-display text-3xl font-bold">
        {isRecruiter ? 'Register as recruiter' : config.title}
      </h1>

      {isRecruiter ? (
        <>
          {recruiterFields.map((field) => (
            <label key={field.name} className="block">
              <span className="font-medium">{field.label}</span>

              {field.type === 'textarea' ? (
                <textarea
                  className="input mt-1 min-h-24"
                  maxLength={1000}
                  value={values[field.name] || ''}
                  onChange={(e) => updateValue(field.name, e.target.value)}
                />
              ) : (
                <input
                  className="input mt-1"
                  type={field.type}
                  required={field.required || false}
                  minLength={
                    field.name === 'password' ? 8 : undefined
                  }
                  value={values[field.name] || ''}
                  onChange={(e) => updateValue(field.name, e.target.value)}
                />
              )}
            </label>
          ))}

          <label className="block">
            <span className="font-medium">Company Size</span>
            <select
              className="input mt-1"
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
            >
              <option value="">Select company size</option>
              <option value="1-10">1-10 employees</option>
              <option value="11-50">11-50 employees</option>
              <option value="51-200">51-200 employees</option>
              <option value="201-500">201-500 employees</option>
              <option value="501-1000">501-1000 employees</option>
              <option value="1000+">1000+ employees</option>
            </select>
          </label>

          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Your recruiter account will be reviewed by an administrator.
            You can access recruiter features after approval.
          </p>
        </>
      ) : (
        config.fields.map((field) => (
          <label key={field} className="block capitalize">
            {field}
            <input
              className="input mt-1"
              required
              type={field === 'name' ? 'text' : field}
              minLength={
                field === 'password' && mode !== 'login' ? 8 : undefined
              }
              value={values[field] || ''}
              onChange={(e) => updateValue(field, e.target.value)}
            />
          </label>
        ))
      )}

      <button className="btn w-full" disabled={busy}>
        {busy ? 'Please wait…' : isRecruiter ? 'Submit recruiter registration' : config.title}
      </button>
    </form>
  );
}