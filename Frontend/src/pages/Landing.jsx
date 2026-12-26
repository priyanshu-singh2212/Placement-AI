import { Link } from 'react-router-dom';

const steps = ['Pending', 'Shortlisted', 'Selected'];

const roles = [
  ['For students', 'Upload your resume, get an ATS score with fixes, rehearse with AI-scored mock interviews and see jobs ranked by how well your skills match.'],
  ['For recruiters', 'Post jobs, read applications in one list and move candidates from pending to shortlisted or selected in a click.'],
  ['For administrators', 'Approve recruiters, manage accounts and watch platform activity from a single overview.'],
];

function Ring() {
  const r = 52;
  const c = 2 * Math.PI * r;

  return (
    <svg viewBox="0 0 130 130" className="h-36 w-36" role="img" aria-label="Sample ATS score of 86 out of 100">
      <circle cx="65" cy="65" r={r} fill="none" stroke="#ffffff22" strokeWidth="12" />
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
      <text x="65" y="74" textAnchor="middle" className="fill-white font-display text-4xl font-bold">
        86
      </text>
    </svg>
  );
}

export default function Landing() {
  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
          <div className="rise">
            <h1 className="text-5xl font-extrabold leading-[1.05] md:text-6xl">
              Walk into the interview already scored.
            </h1>

            <p className="mt-6 max-w-md text-lg text-slate-300">
              See how your resume performs with applicant tracking systems, practise with an AI interviewer, then apply to jobs that match your skills.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn">
                Register as student
              </Link>

            <Link
  to="/register?type=recruiter"
                className="rounded-lg bg-amber-400 px-5 py-2.5 font-semibold text-slate-900 hover:bg-amber-300"
              >
                Register as recruiter
              </Link>

            
            </div>
          </div>

          <div
            className="rise rounded-3xl bg-white/5 p-6 ring-1 ring-white/15"
            style={{ animationDelay: '.15s' }}
          >
            <div className="flex items-center gap-6">
              <Ring />
              <div>
                <p className="font-display text-2xl font-bold">Resume score</p>
                <p className="mt-1 text-slate-300">
                  Strengths, gaps and fixes, in plain language.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {steps.map((s, i) => (
                <span key={s} className="flex flex-1 items-center gap-2">
                  <span
                    className={`flex-1 rounded-full px-3 py-1.5 text-center text-sm font-medium ${
                      i === 1 ? 'bg-cobalt' : 'bg-white/10'
                    }`}
                  >
                    {s}
                  </span>
                  {i < 2 && (
                    <span className="text-slate-400" aria-hidden="true">
                      ›
                    </span>
                  )}
                </span>
              ))}
            </div>

            <p className="mt-4 text-sm text-slate-400">
              Sample preview. Your real score appears after you upload a resume.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 py-16 md:grid-cols-3">
        {roles.map(([t, d]) => (
          <div key={t} className="panel">
            <h2 className="font-display text-2xl font-bold">{t}</h2>
            <p className="mt-3 text-slate-600">{d}</p>
          </div>
        ))}
      </section>

      <section className="bg-cobalt text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-12">
          <h2 className="text-3xl font-bold">Ready to join our platform?</h2>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-lg bg-white px-5 py-2.5 font-semibold text-cobalt hover:bg-cobalt-soft"
            >
              Register as student
            </Link>

            <Link to="/register?type=recruiter"
              className="rounded-lg bg-amber-400 px-5 py-2.5 font-semibold text-slate-900 hover:bg-amber-300"
            >
              Register as recruiter
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}