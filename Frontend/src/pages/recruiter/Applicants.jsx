
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

const statuses = ['Pending', 'Shortlisted', 'Rejected', 'Selected'];

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-700',
  Shortlisted: 'bg-blue-100 text-blue-700',
  Rejected: 'bg-red-100 text-red-700',
  Selected: 'bg-green-100 text-green-700',
};

export default function Applicants() {
  const { jobId } = useParams();

  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    let active = true;

    const loadApplicants = async () => {
      try {
        const { data: result } = await API.get(
          `/recruiter/jobs/${jobId}/applicants`
        );

        if (active) setData(result);
      } catch (error) {
        if (active) {
          toast.error(errorText(error));
          setData({ applications: [] });
        }
      }
    };

    loadApplicants();

    return () => {
      active = false;
    };
  }, [jobId]);

  const updateStatus = async (application, status) => {
    const previousStatus = application.status;

    setUpdating(application._id);

    setData((previous) => ({
      ...previous,
      applications: previous.applications.map((item) =>
        item._id === application._id ? { ...item, status } : item
      ),
    }));

    try {
      const { data: result } = await API.put(
        `/recruiter/applications/${application._id}/status`,
        { status }
      );

      toast.success(result.message || 'Application status updated.');
    } catch (error) {
      setData((previous) => ({
        ...previous,
        applications: previous.applications.map((item) =>
          item._id === application._id
            ? { ...item, status: previousStatus }
            : item
        ),
      }));

      toast.error(errorText(error));
    } finally {
      setUpdating(null);
    }
  };

  const downloadResume = async (application) => {
    try {
      setDownloading(application._id);

      const response = await API.get(
        `/recruiter/applications/${application._id}/resume`,
        { responseType: 'blob' }
      );

      const blobUrl = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = application.resume.split('/').pop().split('?')[0];

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(blobUrl);

      toast.success('Resume downloaded successfully.');
    } catch (error) {
      toast.error('Unable to download resume. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  if (!data) {
    return (
      <div className="panel py-12 text-center text-slate-500">
        Loading applicants...
      </div>
    );
  }

  const applications = data.applications || [];

  const total = applications.length;
  const pending = applications.filter((a) => a.status === 'Pending').length;
  const shortlisted = applications.filter((a) => a.status === 'Shortlisted').length;
  const selected = applications.filter((a) => a.status === 'Selected').length;

  return (
    <div className="space-y-6">
      <Link
        to="/recruiter/jobs"
        className="inline-flex items-center gap-2 font-semibold text-cobalt hover:underline"
      >
        ← Back to My Jobs
      </Link>

      <section className="rounded-2xl bg-ink p-7 text-white">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Recruiter Workspace
        </p>

        <h1 className="mt-3 text-3xl font-bold">Applicants</h1>

        <p className="mt-2 text-slate-300">
          {data.job?.title
            ? `Applications received for ${data.job.title}`
            : 'Review candidates and manage their application status.'}
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ['Total Applicants', total, 'text-cobalt'],
          ['Pending', pending, 'text-amber-600'],
          ['Shortlisted', shortlisted, 'text-blue-600'],
          ['Selected', selected, 'text-green-600'],
        ].map(([label, number, color]) => (
          <div key={label} className="panel">
            <p className="text-sm text-slate-500">{label}</p>
            <p className={`mt-2 text-3xl font-bold ${color}`}>{number}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800">
          Candidate Applications
        </h2>

        {!applications.length && (
          <div className="panel py-12 text-center">
            <h3 className="text-xl font-bold text-slate-800">
              No applicants yet
            </h3>
            <p className="mt-2 text-slate-500">
              Applications will appear here when students apply for this job.
            </p>
          </div>
        )}

        {applications.map((application) => {
          const student = application.studentId;
          const expanded = open === application._id;
          const hasResume = Boolean(application.resume);

          return (
            <article key={application._id} className="panel space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    {student?.name || 'Deleted user'}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {student?.email || 'Email unavailable'}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Applied on{' '}
                    {application.createdAt
                      ? new Date(application.createdAt).toLocaleDateString()
                      : 'Date unavailable'}
                  </p>

                  <div className="mt-2">
                    {hasResume ? (
                      <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Resume Provided
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                        Resume not provided
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyles[application.status] || statusStyles.Pending
                  }`}
                >
                  {application.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  Application Status

                  <select
                    aria-label={`Status for ${student?.name || 'applicant'}`}
                    className="input w-auto"
                    value={application.status}
                    disabled={updating === application._id}
                    onChange={(event) =>
                      updateStatus(application, event.target.value)
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="font-semibold text-cobalt hover:underline"
                  onClick={() => setOpen(expanded ? null : application._id)}
                >
                  {expanded ? 'Hide Details' : 'View Details'}
                </button>
              </div>

              {expanded && (
                <div className="space-y-3 rounded-xl bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-bold text-slate-700">
                      Cover Letter
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                      {application.coverLetter || 'No cover letter provided.'}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-700">
                      Resume
                    </p>

                    {hasResume ? (
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <p className="break-all text-sm text-slate-600">
                          {application.resume.split('/').pop().split('?')[0]}
                        </p>

                        <button
                          type="button"
                          disabled={downloading === application._id}
                          onClick={() => downloadResume(application)}
                          className="rounded-lg bg-cobalt px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {downloading === application._id
                            ? 'Downloading...'
                            : 'Download Resume'}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3">
                        <p className="font-semibold text-red-700">
                          Resume not provided
                        </p>
                        <p className="mt-1 text-sm text-red-600">
                          This student submitted the application without attaching a resume.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
