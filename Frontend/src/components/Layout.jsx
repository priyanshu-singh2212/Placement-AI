import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const home = useLocation().pathname === '/';

  return (
    <div className="flex min-h-screen flex-col">
      <header className={home ? 'bg-ink text-white' : 'border-b border-slate-200 bg-white'}>
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-5 py-4">
          <Link to="/" className="mr-auto font-display text-xl font-extrabold tracking-tight">
            Placement<span className="text-marigold">.</span>AI
          </Link>

          {user ? (
            <>
              <Link to={homeFor(user)} className="font-medium">
                Dashboard
              </Link>
              <button onClick={logout} className="font-medium">
                Log out
              </button>
            </>
          ) : (
            <Link
  to="/login"
  className="rounded-lg bg-cobalt px-5 py-2.5 font-semibold text-white shadow-md transition hover:bg-blue-700 hover:shadow-lg"
>
  Log in
</Link>
          )}
        </nav>
      </header>

      <main className={home ? 'flex-1' : 'mx-auto w-full max-w-6xl flex-1 px-5 py-8'}>
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-slate-500">
        Placement.AI · Resume scoring, mock interviews and job matching in one place
      </footer>
    </div>
  );
}