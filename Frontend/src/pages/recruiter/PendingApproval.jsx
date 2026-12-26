import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function PendingApproval() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="panel w-full max-w-lg space-y-6 text-center">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-10 w-10 text-amber-600"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>

        <div>
          <h1 className="font-display text-3xl font-bold text-slate-800">
            Approval Pending
          </h1>

          <p className="mt-3 text-slate-600">
            Hello {user?.name || 'Recruiter'},
            your recruiter account has been registered successfully.
          </p>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold text-amber-800">
            Your account is awaiting Admin approval.
          </p>

          <p className="mt-2 text-sm text-amber-700">
            Our administrator will review your company information.
            You will be able to access recruiter features after your
            account has been approved.
          </p>
        </div>

        <div className="space-y-2 text-left text-sm text-slate-600">
          <p>
            <strong>Email:</strong> {user?.email || 'Not available'}
          </p>

          <p>
            <strong>Account Type:</strong> Recruiter
          </p>

          <p>
            <strong>Status:</strong> Pending
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-slate-500">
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
            className="block text-sm font-medium text-blue-600 hover:underline"
          >
            Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}