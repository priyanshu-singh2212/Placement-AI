
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const home = useLocation().pathname === '/';

  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-hidden">

      {/* Header */}
      <header
        className={
          home
            ? 'bg-ink text-white'
            : 'border-b border-slate-200 bg-white'
        }
      >
        <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">

          {/* Brand */}
          <Link
            to="/"
            className="mr-auto shrink-0 font-display text-xl font-extrabold tracking-tight sm:text-2xl"
          >
            Placement<span className="text-marigold">.</span>AI
          </Link>

          {/* Navigation */}
          {user ? (
            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-4">
              <Link
                to={homeFor(user)}
                className="rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-white/10 sm:text-base"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-current/20 px-3 py-2 text-sm font-medium transition hover:bg-black/5 sm:px-4 sm:text-base"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-cobalt px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 hover:shadow-lg sm:px-5 sm:text-base"
            >
              Log in
            </Link>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main
        className={
          home
            ? 'min-w-0 flex-1'
            : 'mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-8'
        }
      >
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs leading-6 text-slate-500 sm:px-6 sm:py-6 sm:text-sm">
        <p>
          Placement.AI · Resume scoring, mock interviews and job matching in one place
        </p>
      </footer>

    </div>
  );
}
