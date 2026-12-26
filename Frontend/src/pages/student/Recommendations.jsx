
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';

const getScoreColor = (score) => {
  if (score >= 80) return 'text-green-700 bg-green-50';
  if (score >= 60) return 'text-blue-700 bg-blue-50';
  if (score >= 40) return 'text-amber-700 bg-amber-50';
  return 'text-slate-700 bg-slate-100';
};

const formatSalary = (min, max) => {
  if (!min && !max) return null;

  const format = (value) =>
    `₹${Number(value).toLocaleString('en-IN')}`;

  if (min && max) return `${format(min)} – ${format(max)}`;
  if (min) return `From ${format(min)}`;
  return `Up to ${format(max)}`;
};

function SkillList({ title, skills, type }) {
  const styles = {
    matched: 'bg-green-50 text-green-800 border-green-100',
    missing: 'bg-amber-50 text-amber-800 border-amber-100',
  };

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-slate-700">
        {title}
      </h3>

      {skills?.length ? (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${styles[type]}`}
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          {type === 'matched'
            ? 'No matched skills listed.'
            : 'No missing skills listed.'}
        </p>
      )}
    </div>
  );
}

function RecommendationCard({ recommendation }) {
  const job = recommendation.jobId;
  const score = Math.min(
    100,
    Math.max(0, Number(recommendation.matchScore) || 0)
  );

  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <article className="panel space-y-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      {/* Job heading and match score */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-cobalt">
            AI Recommended Job
          </span>

          <h2 className="mt-2 text-xl font-bold text-slate-900">
            {job.title}
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            {job.recruiterId?.name || 'Recruiter'}
          </p>
        </div>

        <div className={`rounded-xl px-4 py-3 text-center ${getScoreColor(score)}`}>
          <p className="text-2xl font-extrabold">
            {score}%
          </p>
          <p className="text-xs font-semibold">
            Match
          </p>
        </div>
      </div>

      {/* Job details */}
      <div className="flex flex-wrap gap-2">
        {job.location && (
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">
            📍 {job.location}
          </span>
        )}

        {job.employmentType && (
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">
            💼 {job.employmentType}
          </span>
        )}

        {job.experienceRequired && (
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">
            🎓 {job.experienceRequired}
          </span>
        )}

        {salary && (
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">
            💰 {salary}
          </span>
        )}
      </div>

      {/* Match progress */}
      <div>
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold text-slate-700">
            AI Compatibility
          </span>
          <span className="font-bold text-slate-800">
            {score}%
          </span>
        </div>

        <div
          className="h-3 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="AI job match score"
        >
          <div
            className="h-full rounded-full bg-cobalt transition-all duration-500"
            style={{ width: `${score}%` }}
          />
        </div>
      </div>

      {/* AI explanation */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <h3 className="font-bold text-slate-800">
          Why AI Recommended This Job
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          {recommendation.explanation ||
            'This job matches some of the information in your student profile.'}
        </p>
      </div>

      {/* Skills */}
      <div className="grid gap-4 md:grid-cols-2">
        <SkillList
          title="✓ Matched Skills"
          skills={recommendation.matchedSkills}
          type="matched"
        />

        <SkillList
          title="＋ Skills to Improve"
          skills={recommendation.missingSkills}
          type="missing"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          Improve your profile to increase your match score.
        </p>

        <Link
          to={`/student/jobs?jobId=${job._id}`}
          className="rounded-lg bg-cobalt px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          View Job & Apply →
        </Link>
      </div>
    </article>
  );
}

export default function Recommendations() {
  const [recs, setRecs] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let active = true;

    API.get('/student/recommendations')
      .then(({ data }) => {
        if (!active) return;

        const recommendations = Array.isArray(data.recommendations)
          ? data.recommendations
          : [];

        setRecs(
          recommendations
            .filter((item) => item?.jobId?._id)
            .sort(
              (a, b) =>
                (Number(b.matchScore) || 0) -
                (Number(a.matchScore) || 0)
            )
        );
      })
      .catch((error) => {
        if (!active) return;

        const message = errorText(error);
        setMsg(message);
        setRecs([]);
        toast.error(message);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!recs) {
    return (
      <section className="panel py-12 text-center">
        <p className="font-semibold text-cobalt">
          Finding your best job matches...
        </p>
        <p className="mt-2 text-sm text-slate-500">
          AI is loading your recommendations.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl bg-ink p-8 text-white">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Personalised Career Opportunities
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Recommended Jobs
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          Discover job opportunities selected using your skills,
          education and experience. Each match includes an AI
          compatibility score and personalised insights.
        </p>

        <div className="mt-6 inline-flex rounded-lg bg-white/10 px-4 py-3">
          <span className="text-sm">
            <strong className="text-xl">{recs.length}</strong>
            {' '}recommended {recs.length === 1 ? 'job' : 'jobs'}
          </span>
        </div>
      </section>

      {/* Empty state */}
      {recs.length === 0 ? (
        <section className="panel py-12 text-center">
          <div className="text-4xl">🔎</div>

          <h2 className="mt-4 text-xl font-bold text-slate-800">
            No Job Matches Found
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
            {msg ||
              'We could not find suitable recommendations right now. Add more skills and experience to your profile, and check again when new jobs are available.'}
          </p>

          <Link
            to="/student/profile"
            className="mt-5 inline-block rounded-lg bg-cobalt px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Update My Profile
          </Link>

          <div>
            <Link
              to="/student/jobs"
              className="mt-4 inline-block text-sm font-semibold text-cobalt underline"
            >
              Browse All Jobs
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Best Matches For You
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Sorted by highest AI match score.
              </p>
            </div>

            <Link
              to="/student/profile"
              className="text-sm font-semibold text-cobalt underline"
            >
              Update Profile
            </Link>
          </div>

          <div className="space-y-5">
            {recs.map((recommendation) => (
              <RecommendationCard
                key={recommendation._id || recommendation.jobId._id}
                recommendation={recommendation}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
