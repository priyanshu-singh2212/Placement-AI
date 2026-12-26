import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

const statusStyles = {
  Pending: 'bg-amber-100 text-amber-700',
  Shortlisted: 'bg-blue-100 text-blue-700',
  Selected: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

const statusDescriptions = {
  Pending: 'Your application is waiting for recruiter review.',
  Shortlisted: 'Congratulations! Your application has been shortlisted.',
  Selected: 'Congratulations! You have been selected.',
  Rejected: 'Your application was not selected for this position.',
};

export default function Applications() {
  const [apps, setApps] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data } = await API.get('/student/applications');
        setApps(data.applications || []);
      } catch (error) {
        toast.error(errorText(error));
        setApps([]);
      }
    };

    fetchApplications();
  }, []);

  if (!apps) {
    return (
      <div className="panel py-12 text-center text-slate-500">
        Loading your applications...
      </div>
    );
  }

  const total = apps.length;
  const pending = apps.filter((a) => a.status === 'Pending').length;
  const shortlisted = apps.filter((a) => a.status === 'Shortlisted').length;
  const selected = apps.filter((a) => a.status === 'Selected').length;
  const rejected = apps.filter((a) => a.status === 'Rejected').length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          My Applications
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track the progress of your job applications.
        </p>
      </div>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          ['Total Applications', total, 'text-cobalt'],
          ['Pending', pending, 'text-amber-600'],
          ['Shortlisted', shortlisted, 'text-blue-600'],
          ['Selected', selected, 'text-green-600'],
          ['Rejected', rejected, 'text-red-600'],
        ].map(([label, count, color]) => (
          <div key={label} className="panel">
            <p className="text-sm text-slate-500">{label}</p>
            <p className={`mt-2 text-3xl font-bold ${color}`}>
              {count}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800">
          Application History
        </h2>

        {!apps.length && (
          <div className="panel py-12 text-center">
            <h3 className="text-xl font-bold text-slate-800">
              No Applications Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              You haven't applied for any jobs yet. Explore available jobs
              and submit your first application.
            </p>
          </div>
        )}

        {apps.map((application) => {
          const job = application.jobId;
          const status = application.status || 'Pending';

          return (
            <article
              key={application._id}
              className="panel space-y-4 transition-shadow hover:shadow-md"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {job?.title || 'This job is no longer available'}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {job?.location || 'Location unavailable'}
                  </p>

                  {job?.employmentType && (
                    <span className="mt-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      {job.employmentType}
                    </span>
                  )}
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyles[status] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {status}
                </span>
              </div>

              <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Application Date
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {application.createdAt
                      ? new Date(application.createdAt).toLocaleDateString()
                      : 'Date unavailable'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Application Status
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {status}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-sm text-slate-600">
                  {statusDescriptions[status] ||
                    'Your application status will be updated by the recruiter.'}
                </p>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}