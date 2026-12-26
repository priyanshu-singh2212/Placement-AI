import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function RejectedAccount() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="panel w-full max-w-lg space-y-6 text-center">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-10 w-10 text-red-600"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="m9 9 6 6m0-6-6 6" />
          </svg>
        </div>

        <div>
          <h1 className="font-display text-3xl font-bold text-slate-800">
            Application Not Approved
          </h1>

          <p className="mt-3 text-slate-600">
            Hello {user?.name || 'Recruiter'},
            your recruiter registration has been reviewed by
            our administrator.
          </p>
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="font-semibold text-red-800">
            Your recruiter account has been rejected.
          </p>

          <p className="mt-2 text-sm text-red-700">
            You currently cannot access recruiter dashboard
            features or manage job postings.
          </p>
        </div>

        <div className="space-y-2 text-left text-sm text-slate-600">
          <p>
            <strong>Name:</strong> {user?.name || 'Not available'}
          </p>

          <p>
            <strong>Email:</strong> {user?.email || 'Not available'}
          </p>

          <p>
            <strong>Account Type:</strong> Recruiter
          </p>

          <p>
            <strong>Status:</strong> Rejected
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-slate-500">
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
            className="block text-sm font-medium text-blue-600 hover:underline"
          >
            Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}