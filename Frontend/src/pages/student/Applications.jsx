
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
      <div className="panel w-full min-w-0 px-4 py-10 text-center text-sm text-slate-500 sm:px-6 sm:py-12 sm:text-base">
        Loading your applications...
      </div>
    );
  }

  const total = apps.length;
  const pending = apps.filter((a) => a.status === 'Pending').length;
  const shortlisted = apps.filter((a) => a.status === 'Shortlisted').length;
  const selected = apps.filter((a) => a.status === 'Selected').length;
  const rejected = apps.filter((a) => a.status === 'Rejected').length;

  const statistics = [
    ['Total Applications', total, 'text-cobalt'],
    ['Pending', pending, 'text-amber-600'],
    ['Shortlisted', shortlisted, 'text-blue-600'],
    ['Selected', selected, 'text-green-600'],
    ['Rejected', rejected, 'text-red-600'],
  ];

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 sm:space-y-6">

      {/* Page Heading */}
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold text-slate-900 sm:text-3xl">
          My Applications
        </h1>

        <p className="mt-1 text-sm leading-6 text-slate-500 sm:text-base">
          Track the progress of your job applications.
        </p>
      </div>

      {/* Application Statistics */}
      <section className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {statistics.map(([label, count, color]) => (
          <div
            key={label}
            className="panel min-w-0 p-4 transition-shadow hover:shadow-md sm:p-5"
          >
            <p className="break-words text-xs font-medium text-slate-500 sm:text-sm">
              {label}
            </p>

            <p className={`mt-2 text-2xl font-bold sm:text-3xl ${color}`}>
              {count}
            </p>
          </div>
        ))}
      </section>

      {/* Application History */}
      <section className="min-w-0 space-y-4">
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          Application History
        </h2>

        {/* Empty State */}
        {!apps.length && (
          <div className="panel min-w-0 px-4 py-10 text-center sm:px-8 sm:py-12">
            <h3 className="text-lg font-bold text-slate-800 sm:text-xl">
              No Applications Yet
            </h3>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
              You haven't applied for any jobs yet. Explore available jobs
              and submit your first application.
            </p>
          </div>
        )}

        {/* Application Cards */}
        <div className="min-w-0 space-y-4">
          {apps.map((application) => {
            const job = application.jobId;
            const status = application.status || 'Pending';

            return (
              <article
                key={application._id}
                className="panel min-w-0 space-y-4 transition-shadow hover:shadow-md"
              >
                {/* Job Details and Status */}
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="break-words text-lg font-bold text-slate-900 sm:text-xl">
                      {job?.title || 'This job is no longer available'}
                    </h3>

                    <p className="mt-1 break-words text-sm leading-6 text-slate-500">
                      {job?.location || 'Location unavailable'}
                    </p>

                    {job?.employmentType && (
                      <span className="mt-2 inline-flex max-w-full rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {job.employmentType}
                      </span>
                    )}
                  </div>

                  <span
                    className={`inline-flex w-fit max-w-full shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyles[status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {status}
                  </span>
                </div>

                {/* Application Information */}
                <div className="grid min-w-0 grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Application Date
                    </p>

                    <p className="mt-1 break-words text-sm font-medium text-slate-700">
                      {application.createdAt
                        ? new Date(application.createdAt).toLocaleDateString()
                        : 'Date unavailable'}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Application Status
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {status}
                    </p>
                  </div>
                </div>

                {/* Status Description */}
                <div className="rounded-lg bg-slate-50 p-3 sm:p-4">
                  <p className="break-words text-sm leading-6 text-slate-600">
                    {statusDescriptions[status] ||
                      'Your application status will be updated by the recruiter.'}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
