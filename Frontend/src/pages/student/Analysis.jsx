import Ring from '../../components/Ring';
import useAI from '../../components/useAI';

const List = ({ title, items, color = 'slate' }) => {
  const colors = {
    slate: 'bg-slate-50 border-slate-200 text-slate-800',
    green: 'bg-green-50 border-green-100 text-green-800',
    red: 'bg-red-50 border-red-100 text-red-800',
    blue: 'bg-blue-50 border-blue-100 text-blue-800',
    amber: 'bg-amber-50 border-amber-100 text-amber-800',
  };

  return (
    <section className="panel min-w-0">
      <h3 className="text-lg font-bold text-slate-800">
        {title}
      </h3>

      {items?.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {items.map((item, index) => (
            <li
              key={index}
              className={`flex min-w-0 items-start gap-3 rounded-lg border p-3 text-sm leading-6 break-words ${colors[color] || colors.slate}`}
            >
              <span className="mt-0.5 shrink-0 font-bold">✓</span>
              <span className="min-w-0 break-words">{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          Nothing listed.
        </p>
      )}
    </section>
  );
};

const getScoreLabel = (score) => {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Needs Improvement';
  return 'Needs More Work';
};

export default function Analysis() {
  const {
    data: a,
    loading,
    busy,
    run,
  } = useAI('/ai/resume-analysis', 'analysis');

  if (loading) {
    return (
      <div className="panel py-10 text-center sm:py-12">
        <p className="text-sm text-slate-600 sm:text-base">
          Loading your resume analysis...
        </p>
      </div>
    );
  }

  const score = Number(a?.atsScore) || 0;

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6 sm:space-y-8">

      {/* Header */}
      <section className="relative overflow-hidden rounded-xl bg-ink p-5 text-white sm:rounded-2xl sm:p-8">
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 sm:text-sm">
            AI Career Preparation
          </p>

          <h1 className="mt-3 text-2xl font-bold sm:text-3xl md:text-4xl">
            AI Resume Analysis
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">
            Understand how your resume performs, identify your
            strengths and discover areas where you can improve
            your chances of getting shortlisted.
          </p>

          <button
            type="button"
            className="mt-5 w-full rounded-lg bg-cobalt px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:mt-6 sm:w-auto sm:px-6 sm:text-base"
            disabled={busy}
            onClick={run}
          >
            {busy
              ? 'Analysing your resume...'
              : a
                ? 'Analyse Resume Again'
                : 'Analyse My Resume'}
          </button>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cobalt/20 blur-3xl sm:h-64 sm:w-64" />
      </section>

      {/* Instructions */}
      <section className="rounded-xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
        <h2 className="font-bold text-slate-800">
          Before You Start
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Upload a text-based PDF resume from your Profile & Resume
          page before starting the analysis. Saved results are
          reused until your resume changes.
        </p>
      </section>

      {/* Empty State */}
      {!a && !busy && (
        <section className="panel py-10 text-center sm:py-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl">
            📄
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-800 sm:text-xl">
            Your Resume Analysis Awaits
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
            Analyse your resume to receive an ATS score,
            skill insights and personalised improvement
            recommendations.
          </p>
        </section>
      )}

      {/* Loading State */}
      {busy && (
        <section className="panel text-center">
          <p className="font-semibold text-cobalt">
            AI is analysing your resume...
          </p>

          <p className="mt-2 text-sm text-slate-500">
            This may take a minute. Please keep this page open.
          </p>
        </section>
      )}

      {/* Analysis Results */}
      {a && (
        <>
          {/* ATS Score */}
          <section className="panel">
            <div className="flex min-w-0 flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
              <div className="shrink-0">
                <Ring
                  value={score}
                  label="ATS Score"
                />
              </div>

              <div className="w-full min-w-0 text-center sm:flex-1 sm:text-left">
                <p className="text-sm font-semibold uppercase tracking-wide text-cobalt">
                  Resume Performance
                </p>

                <h2 className="mt-2 text-xl font-bold text-slate-800 sm:text-2xl">
                  {getScoreLabel(score)}
                </h2>

                <p className="mt-3 break-words text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                  {a.summary || 'Your resume analysis is ready.'}
                </p>

                {a.analyzedAt && (
                  <p className="mt-3 text-xs text-slate-500 sm:text-sm">
                    Analysed on{' '}
                    {new Date(a.analyzedAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Skills */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                Skills Assessment
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Skills identified by AI in your resume.
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
              <List
                title="Technical Skills"
                items={a.technicalSkills}
                color="blue"
              />

              <List
                title="Soft Skills"
                items={a.softSkills}
                color="green"
              />
            </div>
          </section>

          {/* Strengths and Weaknesses */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                Resume Evaluation
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Understand what is working well and what needs attention.
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
              <List
                title="Your Strengths"
                items={a.strengths}
                color="green"
              />

              <List
                title="Areas to Improve"
                items={a.weaknesses}
                color="red"
              />
            </div>
          </section>

          {/* Missing Information */}
          <section>
            <List
              title="Missing Information"
              items={a.missingInformation}
              color="amber"
            />
          </section>

          {/* Suggestions */}
          <section>
            <List
              title="AI Improvement Suggestions"
              items={a.improvementSuggestions}
              color="blue"
            />
          </section>

          {/* Footer */}
          <section className="rounded-xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
            <h3 className="font-bold text-slate-800">
              Keep Improving Your Resume
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Apply the suggestions above, update your resume
              and analyse it again to review your improvements.
            </p>
          </section>
        </>
      )}
    </div>
  );
}