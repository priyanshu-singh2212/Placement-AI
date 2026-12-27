
import { Link } from 'react-router-dom';

const steps = ['Pending', 'Shortlisted', 'Selected'];

const roles = [
  [
    'For students',
    'Upload your resume, get an ATS score with fixes, rehearse with AI-scored mock interviews and see jobs ranked by how well your skills match.',
  ],
  [
    'For recruiters',
    'Post jobs, read applications in one list and move candidates from pending to shortlisted or selected in a click.',
  ],
  [
    'For administrators',
    'Approve recruiters, manage accounts and watch platform activity from a single overview.',
  ],
];

function Ring() {
  const r = 52;
  const c = 2 * Math.PI * r;

  return (
    <svg
      viewBox="0 0 130 130"
      className="h-28 w-28 shrink-0 sm:h-36 sm:w-36"
      role="img"
      aria-label="Sample ATS score of 86 out of 100"
    >
      <circle
        cx="65"
        cy="65"
        r={r}
        fill="none"
        stroke="#ffffff22"
        strokeWidth="12"
      />

      <circle
        cx="65"
        cy="65"
        r={r}
        fill="none"
        stroke="#FFB224"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={`${c * 0.86} ${c}`}
        transform="rotate(-90 65 65)"
      />

      <text
        x="65"
        y="74"
        textAnchor="middle"
        className="fill-white font-display text-4xl font-bold"
      >
        86
      </text>
    </svg>
  );
}

export default function Landing() {
  return (
    <div className="min-w-0">

      {/* Hero Section */}
      <section className="overflow-hidden bg-ink text-white">
        <div className="mx-auto grid w-full max-w-6xl min-w-0 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-2 md:gap-12 md:py-24">

          {/* Hero Content */}
          <div className="rise min-w-0">
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl md:leading-[1.05]">
              Walk into the interview already scored.
            </h1>

            <p className="mt-5 max-w-md text-base leading-7 text-slate-300 sm:mt-6 sm:text-lg">
              See how your resume performs with applicant tracking systems,
              practise with an AI interviewer, then apply to jobs that match
              your skills.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
              <Link
                to="/register"
                className="btn w-full text-center sm:w-auto"
              >
                Register as student
              </Link>

              <Link
                to="/register?type=recruiter"
                className="w-full rounded-lg bg-amber-400 px-5 py-2.5 text-center font-semibold text-slate-900 transition hover:bg-amber-300 sm:w-auto"
              >
                Register as recruiter
              </Link>
            </div>
          </div>

          {/* Resume Score Preview */}
          <div
            className="rise min-w-0 rounded-2xl bg-white/5 p-4 ring-1 ring-white/15 sm:rounded-3xl sm:p-6"
            style={{ animationDelay: '.15s' }}
          >
            <div className="flex min-w-0 flex-col items-center gap-4 sm:flex-row sm:gap-6">
              <Ring />

              <div className="min-w-0 text-center sm:text-left">
                <p className="font-display text-xl font-bold sm:text-2xl">
                  Resume score
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-300 sm:text-base">
                  Strengths, gaps and fixes, in plain language.
                </p>
              </div>
            </div>

            {/* Application Steps */}
            <div className="mt-6 flex min-w-0 items-center gap-1 sm:gap-2">
              {steps.map((step, i) => (
                <span
                  key={step}
                  className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2"
                >
                  <span
                    className={`min-w-0 flex-1 rounded-full px-1.5 py-2 text-center text-xs font-medium sm:px-3 sm:text-sm ${
                      i === 1 ? 'bg-cobalt' : 'bg-white/10'
                    }`}
                  >
                    {step}
                  </span>

                  {i < 2 && (
                    <span
                      className="shrink-0 text-sm text-slate-400 sm:text-base"
                      aria-hidden="true"
                    >
                      ›
                    </span>
                  )}
                </span>
              ))}
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-400 sm:text-sm">
              Sample preview. Your real score appears after you upload a resume.
            </p>
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 py-10 sm:px-6 sm:py-16 md:grid-cols-3 md:gap-5">
        {roles.map(([title, description]) => (
          <div
            key={title}
            className="panel h-full min-w-0"
          >
            <h2 className="font-display text-xl font-bold sm:text-2xl">
              {title}
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              {description}
            </p>
          </div>
        ))}
      </section>

      {/* Call To Action */}
      <section className="bg-cobalt text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-10 sm:px-6 sm:py-12 md:flex-row md:items-center md:justify-between">

          <h2 className="max-w-xl text-2xl font-bold leading-tight sm:text-3xl">
            Ready to join our platform?
          </h2>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link
              to="/register"
              className="w-full rounded-lg bg-white px-5 py-2.5 text-center font-semibold text-cobalt transition hover:bg-cobalt-soft sm:w-auto"
            >
              Register as student
            </Link>

            <Link
              to="/register?type=recruiter"
              className="w-full rounded-lg bg-amber-400 px-5 py-2.5 text-center font-semibold text-slate-900 transition hover:bg-amber-300 sm:w-auto"
            >
              Register as recruiter
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
