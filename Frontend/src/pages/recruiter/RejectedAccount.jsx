
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function RejectedAccount() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <div className="panel w-full max-w-lg space-y-5 p-5 text-center sm:space-y-6 sm:p-8">

        {/* Rejection Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 sm:h-20 sm:w-20">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-8 w-8 text-red-600 sm:h-10 sm:w-10"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="m9 9 6 6m0-6-6 6" />
          </svg>
        </div>

        {/* Heading */}
        <div>
          <h1 className="font-display text-2xl font-bold leading-tight text-slate-800 sm:text-3xl">
            Application Not Approved
          </h1>

          <p className="mt-3 break-words text-sm leading-relaxed text-slate-600 sm:text-base">
            Hello {user?.name || 'Recruiter'}, your recruiter registration
            has been reviewed by our administrator.
          </p>
        </div>

        {/* Rejection Notice */}
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-left sm:p-5">
          <p className="text-sm font-semibold text-red-800 sm:text-base">
            Your recruiter account has been rejected.
          </p>

          <p className="mt-2 text-sm leading-relaxed text-red-700">
            You currently cannot access recruiter dashboard features
            or manage job postings.
          </p>
        </div>

        {/* Account Information */}
        <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-left text-sm text-slate-600">
          <p className="break-words">
            <strong>Name:</strong> {user?.name || 'Not available'}
          </p>

          <p className="break-words">
            <strong>Email:</strong> {user?.email || 'Not available'}
          </p>

          <p>
            <strong>Account Type:</strong> Recruiter
          </p>

          <p>
            <strong>Status:</strong>{' '}
            <span className="font-semibold text-red-700">Rejected</span>
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-slate-500">
            If you believe this decision was made by mistake,
            please contact the platform administrator.
          </p>

          <button
            type="button"
            onClick={logout}
            className="btn w-full"
          >
            Log out
          </button>

          <Link
            to="/"
            className="block py-2 text-sm font-medium text-blue-600 hover:underline"
          >
            Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}
