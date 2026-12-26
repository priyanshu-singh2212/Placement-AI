import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

function ApplyForm({ job, onDone }) {
  const [cover, setCover] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const needsResume = job.resumeRequired !== false;

  const submit = async (e) => {
    e.preventDefault();

    if (needsResume && !file) {
      toast.error('Attach your resume (PDF) to apply for this job.');
      return;
    }

    if (file && file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed.');
      return;
    }

    const form = new FormData();
    form.append('jobId', job._id);

    if (cover.trim()) {
      form.append('coverLetter', cover.trim());
    }

    if (file) {
      form.append('resume', file);
    }

    setBusy(true);

    try {
      const { data } = await API.post('/student/applications', form);
      toast.success(data.message || 'Application submitted successfully.');
      onDone();
    } catch (error) {
      toast.error(errorText(error));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 space-y-4 border-t border-slate-200 pt-4">
      <h3 className="font-semibold text-slate-800">Apply for this job</h3>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">
          Cover Letter (Optional)
        </span>
        <textarea
          className="input mt-1"
          rows={4}
          maxLength={2000}
          placeholder="Introduce yourself and explain why you are suitable for this role..."
          value={cover}
          onChange={(e) => setCover(e.target.value)}
        />
        <span className="mt-1 block text-right text-xs text-slate-400">
          {cover.length}/2000 characters
        </span>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">
          Resume (PDF) {needsResume ? '- Required' : '- Optional'}
        </span>
        <input
          className="mt-2 block w-full text-sm"
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
      </label>

      {file && (
        <p className="text-sm text-slate-600">
          Selected file: {file.name}
        </p>
      )}

      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Submitting Application...' : 'Submit Application'}
      </button>
    </form>
  );
}

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState(null);
  const [applied, setApplied] = useState(new Set());

  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('');
  const [type, setType] = useState('');
  const [skill, setSkill] = useState('');

  const [open, setOpen] = useState(null);

  const selectedJobId = searchParams.get('jobId');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const [jobsResponse, applicationsResponse] = await Promise.all([
          API.get('/jobs'),
          API.get('/student/applications'),
        ]);

        const fetchedJobs = jobsResponse.data.jobs || [];
        const applications = applicationsResponse.data.applications || [];

        setJobs(fetchedJobs);

        const appliedJobIds = applications
          .map((application) => application.jobId?._id)
          .filter(Boolean);

        setApplied(new Set(appliedJobIds));
      } catch (error) {
        toast.error(errorText(error));
        setJobs([]);
      }
    };

    fetchJobs();
  }, []);

  useEffect(() => {
    if (!jobs || !selectedJobId) return;

    const selectedJob = jobs.find((job) => job._id === selectedJobId);

    if (selectedJob) {
      setOpen(selectedJob._id);
    } else {
      toast.error('The recommended job could not be found.');
    }
  }, [jobs, selectedJobId]);

  const shown = useMemo(() => {
    return (jobs || []).filter((job) => {
      const searchText = `${job.title || ''} ${job.description || ''}`.toLowerCase();
      const location = (job.location || '').toLowerCase();
      const requiredSkills = job.requiredSkills || [];

      return (
        (!q || searchText.includes(q.toLowerCase())) &&
        (!loc || location.includes(loc.toLowerCase())) &&
        (!type || job.employmentType === type) &&
        (
          !skill ||
          requiredSkills.some((item) =>
            String(item).toLowerCase().includes(skill.toLowerCase())
          )
        )
      );
    });
  }, [jobs, q, loc, type, skill]);

  const clearFilters = () => {
    setQ('');
    setLoc('');
    setType('');
    setSkill('');
  };

  const formatSalary = (job) => {
    if (job.salaryMin == null && job.salaryMax == null) {
      return 'Salary not specified';
    }

    const min = job.salaryMin != null
      ? Number(job.salaryMin).toLocaleString('en-IN')
      : '';

    const max = job.salaryMax != null
      ? Number(job.salaryMax).toLocaleString('en-IN')
      : '';

    if (min && max) return `₹${min} - ₹${max}`;
    if (min) return `From ₹${min}`;
    return `Up to ₹${max}`;
  };

  const isExpired = (deadline) => {
    if (!deadline) return false;

    const endOfDeadline = new Date(deadline);
    endOfDeadline.setHours(23, 59, 59, 999);

    return endOfDeadline < new Date();
  };

  if (!jobs) {
    return (
      <div className="panel p-6 text-center text-slate-600">
        Loading available jobs...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Explore Jobs
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Discover opportunities and apply for jobs that match your skills.
        </p>
      </div>

      <section className="panel space-y-4">
        <h2 className="font-semibold text-slate-800">
          Find Your Opportunity
        </h2>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <input
            className="input"
            placeholder="Search title or description"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <input
            className="input"
            placeholder="Location"
            value={loc}
            onChange={(e) => setLoc(e.target.value)}
          />

          <input
            className="input"
            placeholder="Search skill"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          />

          <select
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Any Employment Type</option>
            {['Full-time', 'Part-time', 'Internship', 'Contract'].map(
              (item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              )
            )}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-500">
            {shown.length} job{shown.length !== 1 ? 's' : ''} found
          </p>

          <button
            type="button"
            className="text-sm font-medium text-blue-600 hover:underline"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      </section>

      {!shown.length && (
        <div className="panel p-8 text-center">
          <h2 className="font-semibold text-slate-800">
            No Jobs Found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            No open jobs match your search. Try changing or clearing your filters.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {shown.map((job) => {
          const expired = isExpired(job.applicationDeadline);
          const hasApplied = applied.has(job._id);
          const isOpen = open === job._id;

          return (
            <article
              key={job._id}
              className={`panel space-y-3 transition-shadow hover:shadow-md ${
                selectedJobId === job._id ? 'border-2 border-cobalt' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {job.title}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {job.recruiterId?.name || 'Recruiter'}
                    {job.location ? ` · ${job.location}` : ''}
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                  {job.employmentType || 'Job'}
                </span>
              </div>

              <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                <p>
                  <span className="font-medium text-slate-800">Salary:</span>{' '}
                  {formatSalary(job)}
                </p>

                <p>
                  <span className="font-medium text-slate-800">Experience:</span>{' '}
                  {job.experienceRequired || 'Not specified'}
                </p>

                <p>
                  <span className="font-medium text-slate-800">Education:</span>{' '}
                  {job.educationRequired || 'Not specified'}
                </p>

                <p>
                  <span className="font-medium text-slate-800">Resume:</span>{' '}
                  {job.resumeRequired === false ? 'Optional' : 'Required'}
                </p>
              </div>

              {job.requiredSkills?.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-800">
                    Required Skills
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {job.requiredSkills.map((item, index) => (
                      <span
                        key={`${item}-${index}`}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {job.applicationDeadline && (
                <p className="text-sm text-slate-500">
                  Application Deadline:{' '}
                  {new Date(job.applicationDeadline).toLocaleDateString()}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
                <div>
                  {hasApplied ? (
                    <span className="text-sm font-semibold text-green-700">
                      ✓ Application Submitted
                    </span>
                  ) : expired ? (
                    <span className="text-sm font-semibold text-red-600">
                      Application Deadline Passed
                    </span>
                  ) : (
                    <span className="text-sm text-slate-500">
                      Accepting applications
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="text-sm font-semibold text-blue-600 hover:underline"
                  onClick={() => {
                    setOpen(isOpen ? null : job._id);

                    if (selectedJobId) {
                      setSearchParams({});
                    }
                  }}
                >
                  {isOpen ? 'Hide Details' : 'View Details'}
                </button>
              </div>

              {isOpen && (
                <div className="border-t border-slate-200 pt-4">
                  <h3 className="font-semibold text-slate-800">
                    Job Description
                  </h3>

                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {job.description || 'No description provided.'}
                  </p>

                  {hasApplied ? (
                    <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
                      You have already applied for this job.
                    </p>
                  ) : expired ? (
                    <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                      The application deadline for this job has passed.
                    </p>
                  ) : (
                    <ApplyForm
                      job={job}
                      onDone={() => {
                        setApplied((old) => new Set([...old, job._id]));
                      }}
                    />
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