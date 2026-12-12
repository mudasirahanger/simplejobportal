'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand fw-bold" href="/">JobPortal</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><Link className="nav-link" href="/">Jobs</Link></li>
            {user?.role === 'candidate' && (
              <li className="nav-item"><Link className="nav-link" href="/candidate/applications">My Applications</Link></li>
            )}
            {user?.role === 'employer' && (
              <li className="nav-item"><Link className="nav-link" href="/employer">Dashboard</Link></li>
            )}
          </ul>

          {!loading &&
            (user ? (
              <div className="d-flex align-items-center gap-2">
                <span className="text-white small">Hi, {user.name}</span>
                <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link className="btn btn-outline-light btn-sm" href="/login">Login</Link>
                <Link className="btn btn-light btn-sm" href="/register">Register</Link>
              </div>
            ))}
        </div>
      </div>
    </nav>
  );
}