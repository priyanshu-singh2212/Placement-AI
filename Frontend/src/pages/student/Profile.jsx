
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

const emptyEdu = {
  degree: '',
  institution: '',
  fieldOfStudy: '',
  endYear: ''
};

function Section({ title, list, fields, onChange }) {
  const items = list || [];

  const edit = (index, key, value) => {
    onChange(
      items.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    );
  };

  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className="mb-2 text-base font-semibold text-slate-800 sm:text-lg">
        {title}
      </legend>

      {items.map((item, index) => (
        <div
          key={index}
          className="grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 sm:p-4"
        >
          {fields.map(([key, label, type]) =>
            type === 'check' ? (
              <label
                key={key}
                className="flex min-w-0 items-center gap-2 py-2 text-sm text-slate-700 sm:col-span-2"
              >
                <input
                  type="checkbox"
                  checked={!!item[key]}
                  onChange={(e) => edit(index, key, e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-blue-600"
                />
                <span>{label}</span>
              </label>
            ) : (
              <label
                key={key}
                className={`block min-w-0 ${
                  type === 'area' ? 'sm:col-span-2' : ''
                }`}
              >
                <span className="text-sm font-medium text-slate-700">
                  {label}
                </span>

                {type === 'area' ? (
                  <textarea
                    className="input mt-1"
                    rows={3}
                    value={item[key] || ''}
                    onChange={(e) => edit(index, key, e.target.value)}
                  />
                ) : (
                  <input
                    className="input mt-1"
                    type={type || 'text'}
                    value={
                      type === 'date'
                        ? String(item[key] || '').slice(0, 10)
                        : item[key] || ''
                    }
                    onChange={(e) => edit(index, key, e.target.value)}
                  />
                )}
              </label>
            )
          )}

          <button
            type="button"
            className="w-fit py-1 text-left text-sm font-medium text-red-600 hover:underline sm:col-span-2"
            onClick={() =>
              onChange(items.filter((_, i) => i !== index))
            }
          >
            Remove
          </button>
        </div>
      ))}

      <button
        type="button"
        className="inline-flex min-h-10 items-center text-sm font-semibold text-blue-600 hover:underline"
        onClick={() => onChange([...items, {}])}
      >
        + Add {title.toLowerCase()}
      </button>
    </fieldset>
  );
}

export default function Profile() {
  const [p, setP] = useState(null);
  const [skills, setSkills] = useState('');
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  const fileRef = useRef(null);

  const load = (profile = {}) => {
    const safeProfile = {
      education: [],
      experience: [],
      certifications: [],
      projects: [],
      ...profile
    };

    safeProfile.projects = (safeProfile.projects || []).map((project) => ({
      ...project,
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(', ')
        : project.technologies || ''
    }));

    setP(safeProfile);

    setSkills(
      Array.isArray(safeProfile.skills)
        ? safeProfile.skills.join(', ')
        : ''
    );
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await API.get('/student/profile');
        load(data.profile || {});
      } catch (error) {
        if (error.response?.status === 404) {
          load({});
        } else {
          toast.error(errorText(error));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const setField = (key) => (e) => {
    const value = e.target.value;
    setP((old) => ({ ...old, [key]: value }));
  };

  const setEducation = (index, key, value) => {
    setP((old) => ({
      ...old,
      education: old.education.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    }));
  };

  const save = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);

    const body = {
      ...p,
      skills: skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
    };

    [
      '_id',
      'userId',
      'resume',
      'profileImage',
      'createdAt',
      'updatedAt',
      '__v'
    ].forEach((key) => delete body[key]);

    body.projects = (p.projects || []).map((project) => ({
      ...project,
      technologies: String(project.technologies || '')
        .split(',')
        .map((technology) => technology.trim())
        .filter(Boolean)
    }));

    if (!body.gender) delete body.gender;
    if (!body.dateOfBirth) delete body.dateOfBirth;

    try {
      const { data } = await API.put('/student/profile', body);

      load(data.profile || body);
      toast.success(data.message || 'Profile saved successfully.');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];

    e.target.value = '';

    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await API.post('/student/resume', formData, {
        onUploadProgress: (event) => {
          if (event.total) {
            setProgress(
              Math.round((event.loaded * 100) / event.total)
            );
          }
        }
      });

      setP((old) => ({ ...old, resume: data.resume }));
      toast.success(data.message || 'Resume uploaded successfully.');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setProgress(null);
    }
  };

  if (loading) {
    return (
      <div className="panel w-full min-w-0">
        <p className="text-sm text-slate-600 sm:text-base">
          Loading profile...
        </p>
      </div>
    );
  }

  if (!p) {
    return (
      <div className="panel w-full min-w-0">
        <p className="break-words text-sm text-red-600 sm:text-base">
          Unable to load your profile. Please refresh the page.
        </p>
      </div>
    );
  }

  const field = (label, key, type = 'text') => (
    <label className="block min-w-0">
      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>

      <input
        className="input mt-1"
        type={type}
        value={
          type === 'date'
            ? String(p[key] || '').slice(0, 10)
            : p[key] || ''
        }
        onChange={setField(key)}
      />
    </label>
  );

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5 sm:space-y-6">
      {/* Page Heading */}
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold text-slate-900 sm:text-3xl">
          My Profile
        </h1>

        <p className="mt-1 text-sm leading-6 text-slate-500 sm:text-base">
          Manage your personal details, education, experience and resume.
        </p>
      </div>

      {/* Resume Section */}
      <section className="panel min-w-0 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Resume
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Upload your latest resume in PDF format.
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
          {p.resume?.url ? (
            <p className="break-words text-sm text-green-700">
              Resume uploaded
              {p.resume.uploadedAt &&
                ` on ${new Date(p.resume.uploadedAt).toLocaleString()}`}
            </p>
          ) : (
            <p className="text-sm text-slate-600">
              You have not uploaded a resume yet.
            </p>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={upload}
          />

          <button
            type="button"
            className="btn mt-3 w-full sm:w-auto"
            disabled={progress !== null}
            onClick={() => fileRef.current?.click()}
          >
            {progress !== null
              ? `Uploading ${progress}%`
              : p.resume?.url
                ? 'Replace Resume (PDF)'
                : 'Upload Resume (PDF)'}
          </button>

          {progress !== null && (
            <div
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-label="Resume upload progress"
              aria-valuenow={progress}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Profile Form */}
      <form onSubmit={save} className="panel min-w-0 space-y-6">
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
          Personal Information
        </h2>

        {/* Personal Details */}
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          {field('Phone', 'phone')}
          {field('Location', 'location')}
          {field('Date of Birth', 'dateOfBirth', 'date')}

          <label className="block min-w-0">
            <span className="text-sm font-medium text-slate-700">
              Gender
            </span>

            <select
              className="input mt-1"
              value={p.gender || ''}
              onChange={setField('gender')}
            >
              <option value="">Not set</option>

              {['Male', 'Female', 'Other', 'Prefer not to say'].map(
                (gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                )
              )}
            </select>
          </label>

          {field('LinkedIn URL', 'linkedin')}
          {field('GitHub URL', 'github')}
          {field('Portfolio URL', 'portfolio')}
        </div>

        {/* Bio */}
        <label className="block min-w-0">
          <span className="text-sm font-medium text-slate-700">
            Bio
          </span>

          <textarea
            maxLength={500}
            className="input mt-1"
            rows={4}
            value={p.bio || ''}
            onChange={setField('bio')}
            placeholder="Write a short introduction about yourself..."
          />

          <span className="mt-1 block text-right text-xs text-slate-400">
            {(p.bio || '').length}/500 characters
          </span>
        </label>

        {/* Skills */}
        <label className="block min-w-0">
          <span className="text-sm font-medium text-slate-700">
            Skills
          </span>

          <input
            className="input mt-1"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="JavaScript, React, Node.js, MongoDB"
          />

          <span className="mt-1 block text-xs text-slate-400">
            Separate skills using commas.
          </span>
        </label>

        {/* Education */}
        <fieldset className="min-w-0 space-y-4">
          <legend className="mb-2 text-base font-semibold text-slate-800 sm:text-lg">
            Education
          </legend>

          {p.education.map((education, index) => (
            <div
              key={index}
              className="grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 sm:p-4"
            >
              {[
                ['degree', 'Degree'],
                ['institution', 'Institution'],
                ['fieldOfStudy', 'Field of Study'],
                ['endYear', 'End Year']
              ].map(([key, label]) => (
                <label key={key} className="block min-w-0">
                  <span className="text-sm font-medium text-slate-700">
                    {label}
                  </span>

                  <input
                    className="input mt-1"
                    value={education[key] || ''}
                    onChange={(e) =>
                      setEducation(index, key, e.target.value)
                    }
                  />
                </label>
              ))}

              <button
                type="button"
                className="w-fit py-1 text-left text-sm font-medium text-red-600 hover:underline sm:col-span-2"
                onClick={() =>
                  setP((old) => ({
                    ...old,
                    education: old.education.filter(
                      (_, i) => i !== index
                    )
                  }))
                }
              >
                Remove education
              </button>
            </div>
          ))}

          <button
            type="button"
            className="inline-flex min-h-10 items-center text-sm font-semibold text-blue-600 hover:underline"
            onClick={() =>
              setP((old) => ({
                ...old,
                education: [...old.education, { ...emptyEdu }]
              }))
            }
          >
            + Add Education
          </button>
        </fieldset>

        {/* Work Experience */}
        <Section
          title="Work Experience"
          list={p.experience}
          onChange={(experience) =>
            setP((old) => ({ ...old, experience }))
          }
          fields={[
            ['company', 'Company'],
            ['position', 'Position'],
            ['startDate', 'Start Date', 'date'],
            ['endDate', 'End Date', 'date'],
            ['currentlyWorking', 'I currently work here', 'check'],
            ['description', 'Description', 'area']
          ]}
        />

        {/* Projects */}
        <Section
          title="Projects"
          list={p.projects}
          onChange={(projects) =>
            setP((old) => ({ ...old, projects }))
          }
          fields={[
            ['title', 'Project Title'],
            ['projectLink', 'Project Link'],
            ['technologies', 'Technologies (comma separated)'],
            ['description', 'Description', 'area']
          ]}
        />

        {/* Certifications */}
        <Section
          title="Certifications"
          list={p.certifications}
          onChange={(certifications) =>
            setP((old) => ({ ...old, certifications }))
          }
          fields={[
            ['name', 'Certification Name'],
            ['issuer', 'Issuing Organization'],
            ['issueDate', 'Issue Date', 'date'],
            ['certificateLink', 'Certificate Link']
          ]}
        />

        {/* Save Button */}
        <div className="border-t border-slate-200 pt-4">
          <button
            type="submit"
            className="btn w-full sm:w-auto"
            disabled={saving}
          >
            {saving ? 'Saving Profile...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
