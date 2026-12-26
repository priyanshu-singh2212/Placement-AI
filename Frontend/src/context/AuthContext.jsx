import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const homeFor = (user) => {
  if (!user) return '/login';

  if (user.isSuperAdmin) return '/superadmin';

  if (user.role === 'Recruiter') {
    if (user.approvalStatus === 'Rejected') {
      return '/recruiter/rejected';
    }

    if (
      user.approvalStatus !== 'Approved' ||
      user.isApproved === false
    ) {
      return '/recruiter/pending';
    }

    return '/recruiter';
  }

  return `/${user.role.toLowerCase()}`;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    !!localStorage.getItem('token')
  );

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const save = ({ token, user }) => {
    if (token) {
      localStorage.setItem('token', token);
    }

    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
    }
  };

  // Handle expired sessions and blocked accounts.
  useEffect(() => {
    const ended = (e) => {
      logout();
      toast.error(e.detail || 'Please log in again.');
    };

    window.addEventListener('session-ended', ended);

    return () => {
      window.removeEventListener('session-ended', ended);
    };
  }, []);

  // Verify the stored session with the backend.
  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setLoading(false);
      return;
    }

    let saved;

    try {
      saved = JSON.parse(localStorage.getItem('user'));
    } catch {
      saved = null;
    }

    if (!saved?.role) {
      logout();
      setLoading(false);
      return;
    }

    const verifySession = async () => {
      try {
        const { data } = await API.get(
          `/${saved.role.toLowerCase()}/dashboard`
        );

        const updatedUser = data.user;

        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);

      } catch (e) {
        const approvalStatus = e.response?.data?.approvalStatus;

        // Keep pending or rejected recruiters logged in.
        if (
          saved.role === 'Recruiter' &&
          ['Pending', 'Rejected'].includes(approvalStatus)
        ) {
          const updatedUser = {
            ...saved,
            approvalStatus,
            isApproved: false
          };

          localStorage.setItem('user', JSON.stringify(updatedUser));
          setUser(updatedUser);

        } else if (
          e.response?.status === 401 ||
          e.response?.status === 403
        ) {
          logout();

        } else {
          setUser(saved);
          toast.error(errorText(e));
        }
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, save, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
      }