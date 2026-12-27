import { useMemo, useState } from 'react';
import useAI from '../../components/useAI';

const categories = [
  'Technical',
  'Behavioral',
  'Project',
  'Experience',
  'Situational',
];

const difficultyStyles = {
  Easy: 'bg-green-50 text-green-700',
  Medium: 'bg-amber-50 text-amber-700',
  Hard: 'bg-red-50 text-red-700',
};

export default function Questions() {
  const { data, loading, busy, run } = useAI(
    '/ai/interview-questions',
    'interview'
  );

  const [activeCategory, setActiveCategory] = useState('All');

  const questions = Array.isArray(data?.questions)
    ? data.questions
    : [];

  const filteredQuestions = useMemo(() => {
    if (activeCategory === 'All') return questions;

    return questions.filter(
      (question) => question.category === activeCategory
    );
  }, [questions, activeCategory]);

  const categoryCount = (category) =>
    questions.filter(
      (question) => question.category === category
    ).length;

  if (loading) {
    return (
      <div className="panel py-10 text-center sm:py-12">
        <p className="font-medium text-sm text-slate-600 sm:text-base">
          Loading your interview questions...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 space-y-6 sm:space-y-8">

      {/* Header */}
      <section className="relative overflow-hidden rounded-xl bg-ink p-5 text-white sm:rounded-2xl sm:p-8">
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 sm:text-sm">
            AI Interview Preparation
          </p>

          <h1 className="mt-3 text-2xl font-bold sm:text-3xl md:text-4xl">
            AI Interview Questions
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">
            Prepare for interviews with AI-generated questions covering
            technical knowledge, behaviour, projects and real interview
            situations.
          </p>

          <button
            type="button"
            disabled={busy}
            onClick={run}
            className="mt-5 w-full rounded-lg bg-cobalt px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:mt-6 sm:w-auto sm:px-6 sm:text-base"
          >
            {busy
              ? 'Generating questions...'
              : questions.length > 0
                ? 'Generate New Questions'
                : 'Generate Interview Questions'}
          </button>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cobalt/20 blur-3xl sm:h-64 sm:w-64" />
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="panel min-w-0">
          <p className="text-sm font-medium text-slate-500">
            Total Questions
          </p>

          <p className="mt-2 text-3xl font-bold text-cobalt">
            {questions.length}
          </p>
        </div>

        <div className="panel min-w-0">
          <p className="text-sm font-medium text-slate-500">
            Available Categories
          </p>

          <p className="mt-2 text-3xl font-bold text-cobalt">
            {categories.filter(
              (category) => categoryCount(category) > 0
            ).length}
          </p>
        </div>
      </section>

      {/* Category Filters */}
      {questions.length > 0 && (
        <section className="min-w-0">
          <h2 className="mb-3 text-lg font-bold text-slate-800">
            Filter Questions
          </h2>

          <div className="flex flex-wrap gap-2">
            {['All', ...categories].map((category) => {
              const selected = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={selected}
                  className={`rounded-full border px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                    selected
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-cobalt hover:text-cobalt'
                  }`}
                >
                  {category}

                  {category !== 'All' && (
                    <span className="ml-1 opacity-80 sm:ml-2">
                      {categoryCount(category)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Questions */}
      <section className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
            Generated Questions
          </h2>

          {questions.length > 0 && (
            <span className="text-xs text-slate-500 sm:text-sm">
              Showing {filteredQuestions.length} of {questions.length}
            </span>
          )}
        </div>

        {busy && (
          <div className="panel mb-4 text-center text-sm text-slate-600 sm:text-base">
            Your AI interview questions are being generated...
          </div>
        )}

        {!busy && questions.length === 0 ? (
          <div className="panel py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl">
              ✨
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              Ready to practise?
            </h3>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
              Generate your first set of AI interview questions to
              start preparing for your next opportunity.
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={run}
              className="mt-5 w-full rounded-lg bg-cobalt px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto sm:px-6"
            >
              Generate Questions
            </button>
          </div>
        ) : !busy && filteredQuestions.length === 0 ? (
          <div className="panel text-center text-sm text-slate-600 sm:text-base">
            No questions found in this category.
          </div>
        ) : (
          <div className="space-y-6">
            {(activeCategory === 'All'
              ? categories
              : [activeCategory]
            ).map((category) => {
              const categoryQuestions = filteredQuestions.filter(
                (question) => question.category === category
              );

              if (categoryQuestions.length === 0) return null;

              return (
                <div key={category} className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-800 sm:text-lg">
                      {category}
                    </h3>

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-cobalt">
                      {categoryQuestions.length} Questions
                    </span>
                  </div>

                  <div className="space-y-3">
                    {categoryQuestions.map((question, index) => (
                      <article
                        key={question._id || `${category}-${index}`}
                        className="panel min-w-0 transition hover:shadow-md"
                      >
                        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-cobalt">
                              {index + 1}
                            </span>

                            <p className="min-w-0 break-words text-sm font-semibold leading-6 text-slate-800 sm:text-base sm:leading-7">
                              {question.question}
                            </p>
                          </div>

                          {question.difficulty && (
                            <span
                              className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                difficultyStyles[question.difficulty] ||
                                'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {question.difficulty}
                            </span>
                          )}
                        </div>

                        {question.expectedTopics?.length > 0 && (
                          <div className="mt-4 border-t border-slate-100 pt-3">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Expected Topics
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {question.expectedTopics.map((topic, topicIndex) => (
                                <span
                                  key={`${topic}-${topicIndex}`}
                                  className="max-w-full break-words rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                                >
                                  {topic}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Preparation Tip */}
      {questions.length > 0 && (
        <section className="rounded-xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
          <h3 className="font-bold text-slate-800">
            Interview Preparation Tip
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Try answering each question aloud before checking your
            preparation notes. Use examples from your projects and
            experience wherever possible.
          </p>
        </section>
      )}
    </div>
  );
}