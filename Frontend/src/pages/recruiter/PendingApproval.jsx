
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function PendingApproval() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <div className="panel w-full max-w-lg space-y-5 p-5 text-center sm:space-y-6 sm:p-8">

        {/* Pending Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 sm:h-20 sm:w-20">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-8 w-8 text-amber-600 sm:h-10 sm:w-10"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>

        {/* Heading */}
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 sm:text-3xl">
            Approval Pending
          </h1>

          <p className="mt-3 break-words text-sm leading-relaxed text-slate-600 sm:text-base">
            Hello {user?.name || 'Recruiter'}, your recruiter account has
            been registered successfully.
          </p>
        </div>

        {/* Approval Notice */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-left sm:p-5">
          <p className="text-sm font-semibold text-amber-800 sm:text-base">
            Your account is awaiting Admin approval.
          </p>

          <p className="mt-2 text-sm leading-relaxed text-amber-700">
            Our administrator will review your company information.
            You will be able to access recruiter features after your
            account has been approved.
          </p>
        </div>

        {/* Account Information */}
        <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-left text-sm text-slate-600">
          <p className="break-words">
            <strong>Email:</strong> {user?.email || 'Not available'}
          </p>

          <p>
            <strong>Account Type:</strong> Recruiter
          </p>

          <p>
            <strong>Status:</strong>{' '}
            <span className="font-semibold text-amber-700">Pending</span>
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-slate-500">
            Thank you for registering with our AI Recruitment and
            Placement Platform.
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
