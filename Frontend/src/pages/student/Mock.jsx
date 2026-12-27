
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../../services/api';
import Ring from '../../components/Ring';

export default function Mock() {
  const [list, setList] = useState(null);
  const [iv, setIv] = useState(null);
  const [answer, setAnswer] = useState('');
  const [fb, setFb] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadList = async () => {
    setLoading(true);

    try {
      const { data } = await API.get('/ai/mock-interview');

      const interviews = Array.isArray(data.interviews)
        ? data.interviews
        : [];

      setList(
        interviews.sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )
      );
    } catch (error) {
      toast.error(errorText(error));
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const start = async () => {
    setBusy(true);

    try {
      const { data } = await API.post('/ai/mock-interview');

      setIv(data.interview);
      setFb(null);
      setAnswer('');

      toast.success('Mock interview started!');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!answer.trim()) {
      toast.error('Please enter your answer.');
      return;
    }

    setBusy(true);

    try {
      const { data } = await API.post(
        `/ai/mock-interview/${iv._id}/questions/${q._id}/answer`,
        { answer: answer.trim() }
      );

      setIv(data.interview);
      setFb(data.feedback);
      setAnswer('');

      if (data.interview?.status === 'Completed') {
        toast.success('Mock interview completed!');
      } else {
        toast.success('Answer evaluated successfully!');
      }
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const leave = () => {
    setIv(null);
    setFb(null);
    setAnswer('');
    loadList();
  };

  const done = iv?.status === 'Completed';

  const questions = iv?.questions || [];

  const answered = questions.filter(
    (question) => question.answeredAt
  ).length;

  const q = questions.find(
    (question) => !question.answeredAt
  );

  const progress = questions.length
    ? Math.round((answered / questions.length) * 100)
    : 0;

  const completedInterviews = (list || []).filter(
    (interview) => interview.status === 'Completed'
  );

  const averageScore = completedInterviews.length
    ? Math.round(
        completedInterviews.reduce(
          (total, interview) =>
            total + (interview.overallScore || 0),
          0
        ) / completedInterviews.length
      )
    : 0;

  const statusStyle = (status) => {
    if (status === 'Completed') {
      return 'bg-green-50 text-green-700';
    }

    return 'bg-amber-50 text-amber-700';
  };

  if (iv) {
    return (
      <div className="w-full min-w-0 space-y-6">
        {/* Interview Header */}
        <section className="rounded-2xl bg-ink p-5 text-white sm:p-7">
          <button
            type="button"
            onClick={leave}
            className="text-sm font-semibold text-slate-300 hover:text-white"
          >
            ← Back to interviews
          </button>

          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-slate-300">
            AI Mock Interview
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            {done ? 'Interview Completed' : 'Your Interview Session'}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-300 sm:text-base">
            {done
              ? 'Review your answers and overall performance.'
              : 'Answer each question carefully and receive AI feedback.'}
          </p>
        </section>

        {/* Progress */}
        <section className="panel space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-slate-800">
              Interview Progress
            </h2>

            <span className="text-sm font-semibold text-cobalt">
              {answered} / {questions.length} completed
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-cobalt transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-right text-sm text-slate-500">
            {progress}% complete
          </p>
        </section>

        {/* AI Feedback */}
        {fb && (
          <section className="panel space-y-5">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
              <Ring
                value={fb.score}
                label="Answer score"
              />

              <div className="min-w-0 w-full flex-1">
                <h2 className="text-xl font-bold text-slate-800">
                  AI Answer Feedback
                </h2>

                <p className="mt-2 break-words leading-6 text-slate-600">
                  {fb.feedback}
                </p>
              </div>
            </div>

            {fb.strengths?.length > 0 && (
              <div className="rounded-xl bg-green-50 p-4">
                <h3 className="font-bold text-green-800">
                  Your Strengths
                </h3>

                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-green-700">
                  {fb.strengths.map((strength, index) => (
                    <li key={index}>{strength}</li>
                  ))}
                </ul>
              </div>
            )}

            {fb.improvements?.length > 0 && (
              <div className="rounded-xl bg-amber-50 p-4">
                <h3 className="font-bold text-amber-800">
                  Areas to Improve
                </h3>

                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-700">
                  {fb.improvements.map((improvement, index) => (
                    <li key={index}>{improvement}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              className="w-full rounded-lg bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
              onClick={() => setFb(null)}
            >
              {done ? 'View Final Results' : 'Next Question'}
            </button>
          </section>
        )}

        {/* Final Results */}
        {!fb && done && (
          <section className="space-y-5">
            <div className="panel flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
              <Ring
                value={iv.overallScore || 0}
                label="Overall score"
              />

              <div className="min-w-0 text-center sm:text-left">
                <h2 className="text-2xl font-bold text-slate-800">
                  Congratulations!
                </h2>

                <p className="mt-2 text-slate-600">
                  You have completed your mock interview.
                  Review your performance below.
                </p>

                <p className="mt-3 font-semibold text-cobalt">
                  {answered} questions answered
                </p>
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-800">
              Interview Answer Review
            </h2>

            {questions.map((question, index) => (
              <article
                key={question._id || index}
                className="panel min-w-0 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-cobalt">
                    Question {index + 1}
                  </span>

                  {question.score != null && (
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-cobalt">
                      Score: {question.score}
                    </span>
                  )}
                </div>

                <h3 className="break-words font-semibold text-slate-800">
                  {question.question}
                </h3>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="mb-2 text-xs font-bold uppercase text-slate-500">
                    Your Answer
                  </p>

                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                    {question.answer || 'No answer recorded.'}
                  </p>
                </div>

                {question.feedback && (
                  <p className="break-words text-sm leading-6 text-slate-600">
                    <strong>AI Feedback:</strong> {question.feedback}
                  </p>
                )}
              </article>
            ))}

            <button
              type="button"
              onClick={leave}
              className="w-full rounded-lg bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
            >
              Back to Interview History
            </button>
          </section>
        )}

        {/* Current Question */}
        {!fb && !done && q && (
          <form
            onSubmit={submit}
            className="panel min-w-0 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-cobalt">
                Question {answered + 1} of {questions.length}
              </span>

              <div className="flex flex-wrap gap-2">
                {q.category && (
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-cobalt">
                    {q.category}
                  </span>
                )}

                {q.difficulty && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    {q.difficulty}
                  </span>
                )}
              </div>
            </div>

            <div>
              <h2 className="break-words text-xl font-bold leading-8 text-slate-800">
                {q.question}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Take your time and provide a clear, detailed answer.
              </p>
            </div>

            <div>
              <label
                htmlFor="mock-answer"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Your Answer
              </label>

              <textarea
                id="mock-answer"
                className="input w-full"
                rows={7}
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Your answer will be evaluated by AI.
              </p>

              <button
                type="submit"
                className="w-full rounded-lg bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                disabled={busy || !answer.trim()}
              >
                {busy ? 'Evaluating Answer...' : 'Submit Answer'}
              </button>
            </div>
          </form>
        )}

        {!fb && !done && !q && (
          <section className="panel text-center">
            <h2 className="text-xl font-bold text-slate-800">
              Interview status needs attention
            </h2>

            <p className="mt-2 text-slate-600">
              No unanswered question is available, but the interview
              is not marked completed. Please return to your
              interview history and check its status.
            </p>

            <button
              type="button"
              onClick={leave}
              className="mt-5 w-full rounded-lg bg-cobalt px-6 py-3 font-semibold text-white sm:w-auto"
            >
              Back to Interviews
            </button>
          </section>
        )}
      </div>
    );
  }

  // Interview History and Start Page
  return (
    <div className="w-full min-w-0 space-y-8">
      {/* Header */}
      <section className="rounded-2xl bg-ink p-5 text-white sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          AI Interview Preparation
        </p>

        <h1 className="mt-3 text-2xl font-bold sm:text-4xl">
          AI Mock Interview
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
          Practise real interview questions, submit your answers
          and receive AI-powered feedback to improve your
          interview performance.
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={start}
          className="mt-6 w-full rounded-lg bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {busy ? 'Starting Interview...' : 'Start New Interview'}
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="panel min-w-0">
          <p className="text-sm font-medium text-slate-500">
            Total Interviews
          </p>

          <p className="mt-2 text-3xl font-bold text-cobalt">
            {list?.length || 0}
          </p>
        </div>

        <div className="panel min-w-0">
          <p className="text-sm font-medium text-slate-500">
            Completed Interviews
          </p>

          <p className="mt-2 text-3xl font-bold text-green-600">
            {completedInterviews.length}
          </p>
        </div>

        <div className="panel min-w-0 sm:col-span-2 lg:col-span-1">
          <p className="text-sm font-medium text-slate-500">
            Average Score
          </p>

          <p className="mt-2 text-3xl font-bold text-cobalt">
            {completedInterviews.length ? `${averageScore}%` : '—'}
          </p>
        </div>
      </section>

      {/* Instructions */}
      <section className="panel min-w-0">
        <h2 className="text-lg font-bold text-slate-800">
          How Mock Interview Works
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <span className="text-2xl">01</span>
            <h3 className="mt-2 font-bold text-slate-800">
              Start Interview
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Start a session using your saved interview question set.
            </p>
          </div>

          <div>
            <span className="text-2xl">02</span>
            <h3 className="mt-2 font-bold text-slate-800">
              Answer Questions
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Submit your answers one question at a time.
            </p>
          </div>

          <div>
            <span className="text-2xl">03</span>
            <h3 className="mt-2 font-bold text-slate-800">
              Get AI Feedback
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Review your scores, strengths and improvement areas.
            </p>
          </div>
        </div>
      </section>

      {/* Interview History */}
      <section className="min-w-0">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Interview History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Continue previous interviews or review completed sessions.
            </p>
          </div>

          <button
            type="button"
            onClick={loadList}
            disabled={loading}
            className="w-full text-left text-sm font-semibold text-cobalt hover:underline disabled:opacity-50 sm:w-auto sm:text-right"
          >
            Refresh History
          </button>
        </div>

        {loading ? (
          <div className="panel py-8 text-center text-slate-500">
            Loading interview history...
          </div>
        ) : !list?.length ? (
          <div className="panel py-10 text-center">
            <div className="text-3xl">🎯</div>

            <h3 className="mt-3 text-lg font-bold text-slate-800">
              No interviews yet
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              Generate interview questions first, then start
              your first mock interview.
            </p>

            <button
              type="button"
              onClick={start}
              disabled={busy}
              className="mt-5 w-full rounded-lg bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
            >
              {busy ? 'Starting...' : 'Start Your First Interview'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((interview) => (
              <article
                key={interview._id}
                className="panel flex min-w-0 flex-col items-stretch justify-between gap-4 transition hover:shadow-md sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800">
                    Mock Interview
                  </p>

                  <p className="mt-1 break-words text-sm text-slate-500">
                    {new Date(interview.createdAt).toLocaleString()}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(interview.status)}`}
                    >
                      {interview.status}
                    </span>

                    {interview.overallScore != null && (
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-cobalt">
                        Score: {interview.overallScore}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setIv(interview);
                    setFb(null);
                    setAnswer('');
                  }}
                  className="w-full shrink-0 rounded-lg border border-cobalt px-5 py-2.5 text-sm font-semibold text-cobalt transition hover:bg-blue-50 disabled:opacity-50 sm:w-auto"
                >
                  {interview.status === 'Completed'
                    ? 'View Results'
                    : 'Continue Interview'}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
