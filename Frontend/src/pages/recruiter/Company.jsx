
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

const sizes = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

const initialProfile = {
  companyName: '',
  companyDescription: '',
  companyWebsite: '',
  industry: '',
  companySize: '',
  companyLocation: '',
  designation: '',
  phone: '',
  linkedin: '',
};

export default function Company() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const { data } = await API.get('/recruiter/profile');

        if (active) {
          setProfile({ ...initialProfile, ...data.profile });
        }
      } catch (error) {
        if (active) {
          if (error.response?.status === 404) {
            setProfile(initialProfile);
          } else {
            toast.error(errorText(error));
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const updateField = (key, value) => {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleChange = (key) => (event) => {
    updateField(key, event.target.value);
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    setBusy(true);

    const {
      companyName,
      companyDescription,
      companyWebsite,
      industry,
      companySize,
      companyLocation,
      designation,
      phone,
      linkedin,
    } = profile;

    const body = {
      companyName,
      companyDescription,
      companyWebsite,
      industry,
      companySize,
      companyLocation,
      designation,
      phone,
      linkedin,
    };

    if (!body.companySize) {
      delete body.companySize;
    }

    try {
      const { data } = await API.put('/recruiter/profile', body);

      setProfile({ ...initialProfile, ...data.profile });
      toast.success(data.message || 'Company profile updated successfully.');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const field = (label, key, options = {}) => (
    <label className="block min-w-0">
      <span className="text-sm font-semibold text-slate-700">
        {label}{options.required ? ' *' : ''}
      </span>

      <input
        type={options.type || 'text'}
        required={options.required || false}
        maxLength={options.maxLength}
        className="input mt-2"
        placeholder={options.placeholder || `Enter ${label.toLowerCase()}`}
        value={profile[key] || ''}
        onChange={handleChange(key)}
      />
    </label>
  );

  if (loading) {
    return (
      <div className="panel py-12 text-center">
        <p className="text-slate-500">Loading company profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="panel">
        <p className="text-sm text-red-600">
          Unable to load your company profile. Please refresh the page.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Page Header */}
      <section className="min-w-0 rounded-2xl bg-ink p-5 text-white sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 sm:text-sm">
          Recruiter Workspace
        </p>

        <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Company Profile
        </h1>

        <p className="mt-3 max-w-2xl break-words text-sm text-slate-300 sm:text-base">
          Manage your company information and keep your recruiter profile
          updated for students and administrators.
        </p>
      </section>

      {/* Profile Form */}
      <form
        onSubmit={saveProfile}
        className="panel min-w-0 space-y-6 p-4 sm:space-y-7 sm:p-6"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
            Basic Company Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your organization's basic details.
          </p>
        </div>

        {/* Company Fields */}
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {field('Company Name', 'companyName', {
            required: true,
            placeholder: 'Enter your company name',
          })}

          {field('Company Website', 'companyWebsite', {
            type: 'url',
            placeholder: 'https://example.com',
          })}

          {field('Industry', 'industry', {
            placeholder: 'e.g. Information Technology',
          })}

          {field('Company Location', 'companyLocation', {
            placeholder: 'e.g. Kanpur, Uttar Pradesh',
          })}

          {field('Your Designation', 'designation', {
            placeholder: 'e.g. HR Manager',
          })}

          {field('Phone Number', 'phone', {
            type: 'tel',
            placeholder: 'Enter your contact number',
          })}

          {field('LinkedIn Profile', 'linkedin', {
            type: 'url',
            placeholder: 'https://linkedin.com/in/your-profile',
          })}

          <label className="block min-w-0">
            <span className="text-sm font-semibold text-slate-700">
              Company Size
            </span>

            <select
              className="input mt-2"
              value={profile.companySize || ''}
              onChange={handleChange('companySize')}
            >
              <option value="">Select company size</option>

              {sizes.map((size) => (
                <option key={size} value={size}>
                  {size} employees
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Company Description */}
        <div className="border-t border-slate-200 pt-5 sm:pt-6">
          <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
            Company Description
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Tell students and administrators about your organization.
          </p>

          <label className="mt-4 block min-w-0">
            <span className="text-sm font-semibold text-slate-700">
              About Your Company
            </span>

            <textarea
              rows={5}
              maxLength={1000}
              className="input mt-2 resize-y"
              placeholder="Describe your company, its work and opportunities..."
              value={profile.companyDescription || ''}
              onChange={handleChange('companyDescription')}
            />

            <span className="mt-1 block text-right text-xs text-slate-500">
              {(profile.companyDescription || '').length}/1000 characters
            </span>
          </label>
        </div>

        {/* Save Button */}
        <div className="flex min-w-0 flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
          <p className="text-xs text-slate-500 sm:text-sm">
            Fields marked with * are required.
          </p>

          <button
            type="submit"
            className="btn w-full sm:w-auto"
            disabled={busy}
          >
            {busy ? 'Saving Changes...' : 'Save Company Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
