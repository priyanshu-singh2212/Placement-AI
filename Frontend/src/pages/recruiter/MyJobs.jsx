import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

const blank = {
  title: '',
  description: '',
  location: '',
  employmentType: 'Full-time',
  salaryMin: '',
  salaryMax: '',
  skills: '',
  experienceRequired: '',
  educationRequired: '',
  applicationDeadline: '',
  resumeRequired: true,
  status: 'Open',
};

const today = new Date().toLocaleDateString('en-CA');

function JobForm({ job, onSaved, onCancel }) {
  const [values, setValues] = useState(() =>
    job
      ? {
          ...blank,
          ...job,
          salaryMin: job.salaryMin ?? '',
          salaryMax: job.salaryMax ?? '',
          skills: (job.requiredSkills || []).join(', '),
          applicationDeadline: (job.applicationDeadline || '').slice(0, 10),
        }
      : { ...blank }
  );

  const [busy, setBusy] = useState(false);

  const update = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
  };

  const set = (key) => (event) => update(key, event.target.value);

  const submit = async (event) => {
    event.preventDefault();

    if (
      values.salaryMin !== '' &&
      values.salaryMax !== '' &&
      Number(values.salaryMin) > Number(values.salaryMax)
    ) {
      toast.error('Minimum salary cannot exceed maximum salary.');
      return;
    }

    if (
      values.applicationDeadline &&
      values.applicationDeadline < today
    ) {
      toast.error('Application deadline cannot be in the past.');
      return;
    }

    setBusy(true);

    const body = {
      title: values.title.trim(),
      description: values.description.trim(),
      location: values.location.trim(),
      employmentType: values.employmentType,
      experienceRequired: values.experienceRequired,
      educationRequired: values.educationRequired,
      requiredSkills: values.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
      resumeRequired: values.resumeRequired,
      status: values.status,
    };

    if (values.salaryMin !== '') {
      body.salaryMin = Number(values.salaryMin);
    }

    if (values.salaryMax !== '') {
      body.salaryMax = Number(values.salaryMax);
    }

    if (values.applicationDeadline) {
      body.applicationDeadline = values.applicationDeadline;
    }

    try {
      const { data } = job
        ? await API.put(`/jobs/${job._id}`, body)
        : await API.post('/jobs', body);

      toast.success(data.message || 'Job saved successfully.');
      onSaved();
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const field = (label, key, type = 'text', required = false) => (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700">
        {label}{required ? ' *' : ''}
      </span>

      <input
        required={required}
        type={type}
        min={type === 'number' ? 0 : type === 'date' ? today : undefined}
        maxLength={key === 'skills' ? 500 : undefined}
        className="input mt-2"
        value={values[key]}
        onChange={set(key)}
      />
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="rounded-2xl bg-ink p-7 text-white">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Recruiter Workspace
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          {job ? 'Edit Job Posting' : 'Create a New Job'}
        </h1>

        <p className="mt-2 text-slate-300">
          Provide accurate information to attract suitable candidates.
        </p>
      </section>

      <section className="panel space-y-5">
        <h2 className="text-xl font-bold text-slate-800">
          Basic Job Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          {field('Job Title', 'title', 'text', true)}
          {field('Job Location', 'location', 'text', true)}

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">
              Employment Type
            </span>
            <select
              className="input mt-2"
              value={values.employmentType}
              onChange={set('employmentType')}
            >
              {['Full-time', 'Part-time', 'Internship', 'Contract'].map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">
              Job Status
            </span>
            <select
              className="input mt-2"
              value={values.status}
              onChange={set('status')}
            >
              {['Open', 'Closed', 'Draft'].map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>

          {field('Minimum Salary', 'salaryMin', 'number')}
          {field('Maximum Salary', 'salaryMax', 'number')}
          {field('Required Skills (comma separated)', 'skills')}
          {field('Experience Required', 'experienceRequired')}
          {field('Education Required', 'educationRequired')}
          {field('Application Deadline', 'applicationDeadline', 'date')}
        </div>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">
            Job Description *
          </span>
          <textarea
            required
            rows={6}
            className="input mt-2"
            placeholder="Describe the job responsibilities, requirements and expectations..."
            value={values.description}
            onChange={set('description')}
          />
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={values.resumeRequired}
            onChange={(event) => update('resumeRequired', event.target.checked)}
          />
          <span>
            <span className="block font-semibold text-slate-800">
              Resume is compulsory
            </span>
            <span className="mt-1 block text-sm text-slate-500">
              Students must attach a resume when applying for this job.
            </span>
          </span>
        </label>

        <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5">
          <button className="btn" disabled={busy}>
            {busy ? 'Saving...' : job ? 'Save Changes' : 'Publish Job'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
        </div>
      </section>
    </form>
  );
}

export default function MyJobs() {
  const [jobs, setJobs] = useState(null);
  const [form, setForm] = useState(null);

  const load = async () => {
    try {
      const { data } = await API.get('/recruiter/jobs');
      setJobs(data.jobs || []);
    } catch (error) {
      toast.error(errorText(error));
      setJobs([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (job) => {
    if (!window.confirm(`Delete "${job.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      const { data } = await API.delete(`/jobs/${job._id}`);
      toast.success(data.message || 'Job deleted successfully.');
      await load();
    } catch (error) {
      toast.error(errorText(error));
    }
  };

  if (form) {
    return (
      <JobForm
        job={form === 'new' ? null : form}
        onCancel={() => setForm(null)}
        onSaved={() => {
          setForm(null);
          load();
        }}
      />
    );
  }

  if (!jobs) {
    return (
      <div className="panel py-12 text-center text-slate-500">
        Loading your job postings...
      </div>
    );
  }

  const statusStyle = {
    Open: 'bg-green-100 text-green-700',
    Closed: 'bg-red-100 text-red-700',
    Draft: 'bg-slate-100 text-slate-700',
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink p-7 text-white">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Recruiter Workspace
          </p>
          <h1 className="mt-3 text-3xl font-bold">My Job Postings</h1>
          <p className="mt-2 text-slate-300">
            Create and manage your company's job opportunities.
          </p>
        </div>

        <button
          className="rounded-lg bg-cobalt px-5 py-3 font-semibold text-white hover:bg-blue-700"
          onClick={() => setForm('new')}
        >
          + Post a Job
        </button>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="panel">
          <p className="text-sm text-slate-500">Total Jobs</p>
          <p className="mt-2 text-3xl font-bold text-cobalt">{jobs.length}</p>
        </div>

        <div className="panel">
          <p className="text-sm text-slate-500">Open Jobs</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {jobs.filter((job) => job.status === 'Open').length}
          </p>
        </div>

        <div className="panel">
          <p className="text-sm text-slate-500">Closed Jobs</p>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {jobs.filter((job) => job.status === 'Closed').length}
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800">
          Your Job Listings
        </h2>

        {!jobs.length && (
          <div className="panel py-12 text-center">
            <h3 className="text-xl font-bold text-slate-800">
              No jobs posted yet
            </h3>
            <p className="mt-2 text-slate-500">
              Start by publishing your first job opportunity.
            </p>
            <button className="btn mt-5" onClick={() => setForm('new')}>
              Post Your First Job
            </button>
          </div>
        )}

        {jobs.map((job) => (
          <article
            key={job._id}
            className="panel space-y-4 transition hover:shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  {job.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {job.location} · {job.employmentType}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  statusStyle[job.status] || statusStyle.Draft
                }`}
              >
                {job.status}
              </span>
            </div>

            {job.requiredSkills?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-sm text-slate-500">
                Resume: {job.resumeRequired ? 'Required' : 'Optional'}
              </p>

              <div className="flex flex-wrap gap-4 text-sm font-semibold">
                <Link
                  className="text-cobalt hover:underline"
                  to={`/recruiter/jobs/${job._id}/applicants`}
                >
                  Applicants
                </Link>

                <button
                  className="text-slate-700 hover:underline"
                  onClick={() => setForm(job)}
                >
                  Edit
                </button>

                <button
                  className="text-red-600 hover:underline"
                  onClick={() => remove(job)}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}