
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
      <div className="panel py-12 text-center">
        <p className="font-medium text-slate-600">
          Loading your interview questions...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-2xl bg-ink p-8 text-white">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          AI Interview Preparation
        </p>

        <h1 className="mt-3 text-3xl font-bold md:text-4xl">
          AI Interview Questions
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-300">
          Prepare for interviews with AI-generated questions covering
          technical knowledge, behaviour, projects and real interview
          situations.
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={run}
          className="mt-6 rounded-lg bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy
            ? 'Generating questions...'
            : questions.length > 0
              ? 'Generate New Questions'
              : 'Generate Interview Questions'}
        </button>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="panel">
          <p className="text-sm font-medium text-slate-500">
            Total Questions
          </p>
          <p className="mt-2 text-3xl font-bold text-cobalt">
            {questions.length}
          </p>
        </div>

        <div className="panel">
          <p className="text-sm font-medium text-slate-500">
            Available Categories
          </p>
          <p className="mt-2 text-3xl font-bold text-cobalt">
            {categories.filter((category) => categoryCount(category) > 0).length}
          </p>
        </div>
      </section>

      {/* Category Filters */}
      {questions.length > 0 && (
        <section>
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
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-cobalt hover:text-cobalt'
                  }`}
                >
                  {category}
                  {category !== 'All' && (
                    <span className="ml-2 opacity-80">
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
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-800">
            Generated Questions
          </h2>

          {questions.length > 0 && (
            <span className="text-sm text-slate-500">
              Showing {filteredQuestions.length} of {questions.length}
            </span>
          )}
        </div>

        {busy && (
          <div className="panel mb-4 text-center text-slate-600">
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
              className="mt-5 rounded-lg bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              Generate Questions
            </button>
          </div>
        ) : !busy && filteredQuestions.length === 0 ? (
          <div className="panel text-center text-slate-600">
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
                <div key={category}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-800">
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
                        className="panel transition hover:shadow-md"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-cobalt">
                              {index + 1}
                            </span>

                            <p className="font-semibold leading-7 text-slate-800">
                              {question.question}
                            </p>
                          </div>

                          {question.difficulty && (
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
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
                              {question.expectedTopics.map((topic) => (
                                <span
                                  key={topic}
                                  className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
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
        <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">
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
