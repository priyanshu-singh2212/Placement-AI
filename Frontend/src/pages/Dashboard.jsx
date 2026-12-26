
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
      <div className="panel">
        <h1 className="text-2xl font-bold">
          Recruiter Account Status
        </h1>
        <p className="mt-3 text-slate-600">
          Your account is awaiting admin approval.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-2xl bg-ink p-8 text-white">
        <div className="relative z-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            {isRecruiter
              ? 'Recruiter Dashboard'
              : `${user.role} Dashboard`}
          </p>

          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">
            Welcome, {user.name}!
          </h1>

          <p className="mt-3 max-w-2xl text-slate-300">
            {isRecruiter
              ? 'Manage your company profile, publish job opportunities and connect with talented candidates.'
              : isStudent
                ? 'Track your applications, improve your profile and explore opportunities with Placement.AI.'
                : 'Welcome to your Placement.AI dashboard. Here is your latest platform activity.'}
          </p>

          {isRecruiter && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/recruiter/jobs"
                className="rounded-lg bg-cobalt px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
              >
                Manage Jobs
              </Link>

              <Link
                to="/recruiter/company"
                className="rounded-lg border border-white/30 px-5 py-2.5 font-semibold text-white transition hover:bg-white/10"
              >
                Company Profile
              </Link>
            </div>
          )}

          {isStudent && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/student/jobs"
                className="rounded-lg bg-cobalt px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
              >
                Explore Jobs
              </Link>

              <Link
                to="/student/profile"
                className="rounded-lg border border-white/30 px-5 py-2.5 font-semibold text-white transition hover:bg-white/10"
              >
                Complete Profile
              </Link>
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cobalt/20 blur-3xl" />
      </section>

      {/* Statistics */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-slate-800">
          {isRecruiter
            ? 'Your Job Statistics'
            : isStudent
              ? 'Your Placement Overview'
              : 'Overview'}
        </h2>

        {error ? (
          <p role="alert" className="panel text-red-700">
            {error}
          </p>
        ) : !stats ? (
          <p className="text-slate-500">
            Loading dashboard statistics...
          </p>
        ) : (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {Object.entries(stats).map(([label, number]) => (
              <div
                key={label}
                className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <dt className="text-sm font-medium text-slate-600">
                  {label}
                </dt>

                <dd className="mt-2 font-display text-4xl font-bold text-cobalt">
                  {label === 'Profile completion'
                    ? `${number}%`
                    : number}
                </dd>

                {label === 'Profile completion' && (
                  <div
                    className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
                    aria-label={`Profile ${number}% complete`}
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
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                AI Recommended Jobs
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Job opportunities matched with your profile, skills and
                qualifications.
              </p>
            </div>

            <Link
              to="/student/jobs"
              className="font-semibold text-cobalt hover:underline"
            >
              Browse all jobs
            </Link>
          </div>

          {recommendationsLoading ? (
            <div className="panel text-slate-500">
              Finding jobs that match your profile...
            </div>
          ) : recommendationsError ? (
            <p role="alert" className="panel text-red-700">
              {recommendationsError}
            </p>
          ) : recommendations.length === 0 ? (
            <div className="panel">
              <h3 className="font-bold text-slate-800">
                No recommendations available yet
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Complete your profile and add your skills to receive
                relevant job recommendations.
              </p>

              <Link
                to="/student/profile"
                className="mt-4 inline-block rounded-lg bg-cobalt px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
              >
                Update Profile
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {recommendations.map((recommendation) => {
                const job = recommendation.jobId;

                if (!job) return null;

                return (
                  <article
                    key={recommendation._id || job._id}
                    className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">
                          {job.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-600">
                          {job.location || 'Location not specified'}
                        </p>

                        {job.employmentType && (
                          <p className="mt-1 text-sm text-slate-500">
                            {job.employmentType}
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl bg-blue-50 px-4 py-3 text-center">
                        <p className="text-2xl font-bold text-cobalt">
                          {Math.round(recommendation.matchScore || 0)}%
                        </p>

                        <p className="text-xs font-semibold text-slate-600">
                          Match
                        </p>
                      </div>
                    </div>

                    {job.recruiterId?.name && (
                      <p className="mt-3 text-sm text-slate-600">
                        Recruiter: {job.recruiterId.name}
                      </p>
                    )}

                    {recommendation.explanation && (
                      <p className="mt-3 text-sm leading-6 text-slate-700">
                        {recommendation.explanation}
                      </p>
                    )}

                    {recommendation.matchedSkills?.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold text-green-700">
                          Matching Skills
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {recommendation.matchedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {recommendation.missingSkills?.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold text-amber-700">
                          Skills to Improve
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {recommendation.missingSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <Link
                      to={`/student/jobs?jobId=${job._id}`}
                      className="mt-5 inline-block rounded-lg bg-cobalt px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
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
        <section className="panel">
          <h2 className="text-xl font-bold text-slate-800">
            Improve Your Profile
          </h2>

          <p className="mt-2 text-slate-600">
            A complete profile helps recruiters understand your
            education, skills and experience.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold text-cobalt">
              Your profile is {stats['Profile completion']}% complete.
            </p>

            <Link
              to="/student/profile"
              className="rounded-lg bg-cobalt px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
            >
              Update Profile
            </Link>
          </div>
        </section>
      )}

      {/* Student Quick Actions */}
      {isStudent && (
        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-800">
            Quick Actions
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            <Link
              to="/student/profile"
              className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-lg font-bold text-slate-800">
                My Profile
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Update your personal details, skills, education and
                resume.
              </p>
            </Link>

            <Link
              to="/student/jobs"
              className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-lg font-bold text-slate-800">
                Browse Jobs
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Explore available job opportunities and apply.
              </p>
            </Link>

            <Link
              to="/student/applications"
              className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-lg font-bold text-slate-800">
                My Applications
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Check your submitted applications and their status.
              </p>
            </Link>
          </div>
        </section>
      )}

      {/* Recruiter Quick Actions */}
      {isRecruiter && (
        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-800">
            Quick Actions
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            <Link
              to="/recruiter/jobs"
              className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-lg font-bold text-slate-800">
                Manage Jobs
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Create, update and manage your job openings.
              </p>
            </Link>

            <Link
              to="/recruiter/company"
              className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-lg font-bold text-slate-800">
                Company Profile
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                View and update your company information.
              </p>
            </Link>

            <Link
              to="/recruiter/jobs"
              className="panel transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-lg font-bold text-slate-800">
                View Job Postings
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Review your published job opportunities.
              </p>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
