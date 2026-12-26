import { Routes, Route, Navigate } from 'react-router-dom';

import Layout from './components/Layout';
import ProtectedRoute from './routes/ProtectedRoute';

import Landing from './pages/Landing';
import AuthForm from './pages/AuthForm';
import Dashboard from './pages/Dashboard';

// Student components and pages
import StudentLayout from './components/StudentLayout';
import Profile from './pages/student/Profile';
import Jobs from './pages/student/Jobs';
import Applications from './pages/student/Applications';
import Analysis from './pages/student/Analysis';
import Questions from './pages/student/Questions';
import Mock from './pages/student/Mock';
import Recommendations from './pages/student/Recommendations';

// Recruiter components and pages
import RecruiterLayout from './components/RecruiterLayout';
import Company from './pages/recruiter/Company';
import MyJobs from './pages/recruiter/MyJobs';
import Applicants from './pages/recruiter/Applicants';
import PendingApproval from './pages/recruiter/PendingApproval';
import RejectedAccount from './pages/recruiter/RejectedAccount';

// Admin components and pages
import AdminLayout from './components/AdminLayout';
import Users from './pages/admin/Users';
import AdminHome from './pages/admin/AdminHome';
import Invite from './pages/admin/Invite';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>

        {/* Public routes */}
        <Route path="/" element={<Landing />} />

        <Route
          path="/login"
          element={<AuthForm key="login" mode="login" />}
        />

        <Route
          path="/register"
          element={<AuthForm key="register" mode="register" />}
        />

        <Route
          path="/accept-admin-invitation"
          element={<AuthForm key="invite" mode="invite" />}
        />

        {/* Recruiter approval status pages */}
        <Route element={<ProtectedRoute role="Recruiter" />}>
          <Route
            path="/recruiter/pending"
            element={<PendingApproval />}
          />

          <Route
            path="/recruiter/rejected"
            element={<RejectedAccount />}
          />
        </Route>

        {/* Student routes */}
        <Route element={<ProtectedRoute role="Student" />}>
          <Route element={<StudentLayout />}>
            <Route path="/student" element={<Dashboard />} />
            <Route path="/student/profile" element={<Profile />} />
            <Route path="/student/jobs" element={<Jobs />} />
            <Route path="/student/applications" element={<Applications />} />
            <Route path="/student/recommendations" element={<Recommendations />} />
            <Route path="/student/analysis" element={<Analysis />} />
            <Route path="/student/questions" element={<Questions />} />
            <Route path="/student/mock" element={<Mock />} />
          </Route>
        </Route>

        {/* Approved recruiter routes */}
        <Route element={<ProtectedRoute role="Recruiter" />}>
          <Route element={<RecruiterLayout />}>
            <Route path="/recruiter" element={<Dashboard />} />
            <Route path="/recruiter/company" element={<Company />} />
            <Route path="/recruiter/jobs" element={<MyJobs />} />
            <Route
              path="/recruiter/jobs/:jobId/applicants"
              element={<Applicants />}
            />
          </Route>
        </Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute role="Admin" />}>
          <Route path="/admin" element={<AdminLayout base="/admin" />}>
            <Route
              index
              element={<AdminHome base="/admin" />}
            />

            <Route
              path="users"
              element={<Users kind="users" title="All users" />}
            />

            <Route
              path="students"
              element={<Users kind="students" title="Students" />}
            />

            <Route
              path="recruiters"
              element={<Users kind="recruiters" title="Recruiters" />}
            />

            <Route
              path="pending"
              element={<Users kind="pending" title="Pending recruiters" />}
            />
          </Route>
        </Route>

        {/* Super Admin routes */}
        <Route element={<ProtectedRoute role="Admin" superOnly />}>
          <Route
            path="/superadmin"
            element={
              <AdminLayout base="/superadmin" superAdmin />
            }
          >
            <Route
              index
              element={
                <AdminHome base="/superadmin" superAdmin />
              }
            />

            <Route
              path="users"
              element={<Users kind="users" title="All users" />}
            />

            <Route
              path="students"
              element={<Users kind="students" title="Students" />}
            />

            <Route
              path="recruiters"
              element={<Users kind="recruiters" title="Recruiters" />}
            />

            <Route
              path="pending"
              element={<Users kind="pending" title="Pending recruiters" />}
            />

            <Route
              path="admins"
              element={<Users kind="admins" title="Administrators" />}
            />

            <Route path="invite" element={<Invite />} />
          </Route>
        </Route>

        {/* Fallback route */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Route>
    </Routes>
  );
}