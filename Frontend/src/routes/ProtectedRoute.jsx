import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';

export default function ProtectedRoute({ role, superOnly }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="p-8">Checking your session…</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check role and Super Admin permissions.
  if (
    user.role !== role ||
    (superOnly && !user.isSuperAdmin)
  ) {
    return <Navigate to={homeFor(user)} replace />;
  }

  // Restrict recruiter access according to approval status.
  if (user.role === 'Recruiter') {
    const isPending = user.approvalStatus === 'Pending';
    const isRejected = user.approvalStatus === 'Rejected';

    const pendingPath = '/recruiter/pending';
    const rejectedPath = '/recruiter/rejected';

    if (isPending) {
      if (location.pathname !== pendingPath) {
        return <Navigate to={pendingPath} replace />;
      }
    }

    if (isRejected) {
      if (location.pathname !== rejectedPath) {
        return <Navigate to={rejectedPath} replace />;
      }
    }

    if (
      !isPending &&
      !isRejected &&
      (
        user.approvalStatus !== 'Approved' ||
        user.isApproved !== true
      )
    ) {
      return <Navigate to={pendingPath} replace />;
    }
  }

  return <Outlet />;
}