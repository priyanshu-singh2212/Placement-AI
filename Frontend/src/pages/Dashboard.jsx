
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API, { errorText } from '../services/api';
import { useAuth } from '../context/AuthContext';

const count = (list, key, value) =>
  list.filter((item) => item[key] === value).length;

const getProfileCompletion = (profile) => {
  if (!profile) return 0;

  const checks = [
    Boolean(profile.phone),
    Boolean(profile.location),
    Boolean(profile.dateOfBirth),
    Boolean(profile.gender),
    Boolean(profile.bio),
    Boolean(profile.linkedin),
    Boolean(profile.github),
    Boolean(profile.portfolio),
    Array.isArray(profile.skills) && profile.skills.length > 0,
    Boolean(profile.education),
    Array.isArray(profile.experience) && profile.experience.length > 0,
    Array.isArray(profile.projects) && profile.projects.length > 0,
    Array.isArray(profile.certifications) &&
      profile.certifications.length > 0,
    Boolean(profile.resume),
  ];

  return Math.round(
    (checks.filter(Boolean).length / checks.length) * 100
  );
};

const loaders = {
  Student: async () => {
    const [applicationsResponse, profileResponse] = await Promise.all([
      API.get('/student/applications'),
      API.get('/student/profile'),
    ]);

    const applications = applicationsResponse.data.applications || [];
    const profile =
      profileResponse.data.profile || profileResponse.data;

    return {
      'Total applications': applications.length,
      Pending: count(applications, 'status', 'Pending'),
      Shortlisted: count(applications, 'status', 'Shortlisted'),
      Selected: count(applications, 'status', 'Selected'),
      'Profile completion': getProfileCompletion(profile),
    };
  },

  Recruiter: async () => {
    const { jobs = [] } = (await API.get('/recruiter/jobs')).data;

    return {
      'Jobs posted': jobs.length,
      'Open jobs': count(jobs, 'status', 'Open'),
    };
  },

  Admin: async () => {
    const { stats } = (await API.get('/admin/stats')).data;

    return {
      Students: stats.users.students,
      Recruiters: stats.users.recruiters,
      Jobs: stats.jobs.total,
      Applications: stats.applications.total,
      'Pending recruiters': stats.recruiters.pending,
    };
  },
};

export default function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(false);
  const [recommendationsError, setRecommendationsError] = useState('');

  const waiting =
    user.role === 'Recruiter' &&
    user.approvalStatus !== 'Approved';

  const isRecruiter = user.role === 'Recruiter';
  const isStudent = user.role === 'Student';

  useEffect(() => {
    let active = true;

    setStats(null);
    setError('');

    if (!waiting && loaders[user.role]) {
      loaders[user.role]()
        .then((result) => {
          if (active) setStats(result);
        })
        .catch((err) => {
          if (active) setError(errorText(err));
        });
    }

    return () => {
      active = false;
    };
  }, [user.role, waiting]);

  useEffect(() => {
    if (!isStudent) return;

    let active = true;

    const loadRecommendations = async () => {
      setRecommendationsLoading(true);
      setRecommendationsError('');

      try {
        const response = await API.get('/ai/job-recommendations');

        if (active) {
          setRecommendations(response.data.recommendations || []);
        }
      } catch (err) {
        if (active) {
          setRecommendationsError(errorText(err));
        }
      } finally {
        if (active) {
          setRecommendationsLoading(false);
        }
      }
    };

    loadRecommendations();

    return () => {
      active = false;
    };
  }, [isStudent]);

  if (waiting) {
    return (
      <div className="panel w-full min-w-0">
        <h1 className="break-words text-xl font-bold sm:text-2xl">
          Recruiter Account Status
        </h1>

        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          Your account is awaiting admin approval.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 w-full space-y-6 sm:space-y-8">
      {/* Welcome Section */}
      <section className="relative min-w-0 overflow-hidden rounded-2xl bg-ink p-5 text-white sm:p-8">
        <div className="relative z-10 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 sm:text-sm">
            {isRecruiter
              ? 'Recruiter Dashboard'
              : `${user.role} Dashboard`}
          </p>

          <h1 className="mt-3 break-words font-display text-2xl font-bold sm:text-3xl md:text-4xl">
            Welcome, {user.name}!
          </h1>

          <p className="mt-3 max-w-2xl break-words text-sm leading-6 text-slate-300 sm:text-base">
            {isRecruiter
              ? 'Manage your company profile, publish job opportunities and connect with talented candidates.'
              : isStudent
                ? 'Track your applications, improve your profile and explore opportunities with Placement.AI.'
                : 'Welcome to your Placement.AI dashboard. Here is your latest platform activity.'}
          </p>

          {isRecruiter && (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/recruiter/jobs"
                className="inline-flex w-full items-center justify-center rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
              >
                Manage Jobs
              </Link>

              <Link
                to="/recruiter/company"
                className="inline-flex w-full items-center justify-center rounded-lg border border-white/30 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
              >
                Company Profile
              </Link>
            </div>
          )}

          {isStudent && (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/student/jobs"
                className="inline-flex w-full items-center justify-center rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
              >
                Explore Jobs
              </Link>

              <Link
                to="/student/profile"
                className="inline-flex w-full items-center justify-center rounded-lg border border-white/30 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
              >
                Complete Profile
              </Link>
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cobalt/20 blur-3xl" />
      </section>

      {/* Statistics */}
      <section className="min-w-0">
        <h2 className="mb-4 text-lg font-bold text-slate-800 sm:text-xl">
          {isRecruiter
            ? 'Your Job Statistics'
            : isStudent
              ? 'Your Placement Overview'
              : 'Overview'}
        </h2>

        {error ? (
          <p role="alert" className="panel break-words text-sm text-red-700 sm:text-base">
            {error}
          </p>
        ) : !stats ? (
          <p className="text-sm text-slate-500 sm:text-base">
            Loading dashboard statistics...
          </p>
        ) : (
          <dl className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {Object.entries(stats).map(([label, number]) => (
              <div
                key={label}
                className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <dt className="break-words text-sm font-medium text-slate-600">
                  {label}
                </dt>

                <dd className="mt-2 break-words font-display text-3xl font-bold text-cobalt sm:text-4xl">
                  {label === 'Profile completion'
                    ? `${number}%`
                    : number}
                </dd>

                {label === 'Profile completion' && (
                  <div
                    className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                    role="progressbar"
                    aria-label="Profile completion"
                    aria-valuenow={number}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      className="h-full rounded-full bg-cobalt transition-all duration-500"
                      style={{ width: `${number}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* AI Job Recommendations */}
      {isStudent && (
        <section className="min-w-0">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                AI Recommended Jobs
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Job opportunities matched with your profile, skills and
                qualifications.
              </p>
            </div>

            <Link
              to="/student/jobs"
              className="inline-flex w-fit shrink-0 font-semibold text-cobalt hover:underline"
            >
              Browse all jobs
            </Link>
          </div>

          {recommendationsLoading ? (
            <div className="panel text-sm text-slate-500 sm:text-base">
              Finding jobs that match your profile...
            </div>
          ) : recommendationsError ? (
            <p role="alert" className="panel break-words text-sm text-red-700 sm:text-base">
              {recommendationsError}
            </p>
          ) : recommendations.length === 0 ? (
            <div className="panel min-w-0">
              <h3 className="break-words font-bold text-slate-800">
                No recommendations available yet
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Complete your profile and add your skills to receive
                relevant job recommendations.
              </p>

              <Link
                to="/student/profile"
                className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
              >
                Update Profile
              </Link>
            </div>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
              {recommendations.map((recommendation) => {
                const job = recommendation.jobId;

                if (!job) return null;

                return (
                  <article
                    key={recommendation._id || job._id}
                    className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="break-words text-lg font-bold text-slate-800">
                          {job.title}
                        </h3>

                        <p className="mt-1 break-words text-sm text-slate-600">
                          {job.location || 'Location not specified'}
                        </p>

                        {job.employmentType && (
                          <p className="mt-1 break-words text-sm text-slate-500">
                            {job.employmentType}
                          </p>
                        )}
                      </div>

                      <div className="flex w-fit shrink-0 items-center gap-3 rounded-xl bg-blue-50 px-4 py-2 sm:flex-col sm:gap-0 sm:py-3">
                        <p className="text-2xl font-bold text-cobalt">
                          {Math.round(recommendation.matchScore || 0)}%
                        </p>

                        <p className="text-xs font-semibold text-slate-600">
                          Match
                        </p>
                      </div>
                    </div>

                    {job.recruiterId?.name && (
                      <p className="mt-3 break-words text-sm text-slate-600">
                        Recruiter: {job.recruiterId.name}
                      </p>
                    )}

                    {recommendation.explanation && (
                      <p className="mt-3 break-words text-sm leading-6 text-slate-700">
                        {recommendation.explanation}
                      </p>
                    )}

                    {recommendation.matchedSkills?.length > 0 && (
                      <div className="mt-4 min-w-0">
                        <p className="mb-2 text-sm font-semibold text-green-700">
                          Matching Skills
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {recommendation.matchedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="max-w-full break-words rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {recommendation.missingSkills?.length > 0 && (
                      <div className="mt-4 min-w-0">
                        <p className="mb-2 text-sm font-semibold text-amber-700">
                          Skills to Improve
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {recommendation.missingSkills.map((skill) => (
                            <span
                              key={skill}
                              className="max-w-full break-words rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <Link
                      to={`/student/jobs?jobId=${job._id}`}
                      className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
                    >
                      View and Apply
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Profile Completion */}
      {isStudent && stats && (
        <section className="panel min-w-0">
          <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
            Improve Your Profile
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
            A complete profile helps recruiters understand your
            education, skills and experience.
          </p>

          <div className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="break-words font-semibold text-cobalt">
              Your profile is {stats['Profile completion']}% complete.
            </p>

            <Link
              to="/student/profile"
              className="inline-flex w-full items-center justify-center rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
            >
              Update Profile
            </Link>
          </div>
        </section>
      )}

      {/* Student Quick Actions */}
      {isStudent && (
        <section className="min-w-0">
          <h2 className="mb-4 text-lg font-bold text-slate-800 sm:text-xl">
            Quick Actions
          </h2>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              to="/student/profile"
              className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="break-words text-lg font-bold text-slate-800">
                My Profile
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Update your personal details, skills, education and
                resume.
              </p>
            </Link>

            <Link
              to="/student/jobs"
              className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="break-words text-lg font-bold text-slate-800">
                Browse Jobs
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Explore available job opportunities and apply.
              </p>
            </Link>

            <Link
              to="/student/applications"
              className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="break-words text-lg font-bold text-slate-800">
                My Applications
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Check your submitted applications and their status.
              </p>
            </Link>
          </div>
        </section>
      )}

      {/* Recruiter Quick Actions */}
      {isRecruiter && (
        <section className="min-w-0">
          <h2 className="mb-4 text-lg font-bold text-slate-800 sm:text-xl">
            Quick Actions
          </h2>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              to="/recruiter/jobs"
              className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="break-words text-lg font-bold text-slate-800">
                Manage Jobs
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Create, update and manage your job openings.
              </p>
            </Link>

            <Link
              to="/recruiter/company"
              className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="break-words text-lg font-bold text-slate-800">
                Company Profile
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                View and update your company information.
              </p>
            </Link>

            <Link
              to="/recruiter/jobs"
              className="panel min-w-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="break-words text-lg font-bold text-slate-800">
                View Job Postings
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Review your published job opportunities.
              </p>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
