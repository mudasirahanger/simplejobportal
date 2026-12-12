'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(form.email, form.password);
      router.push('/'); // Part 2: employers will go to /employer
    } catch (err) {
      setError(err.errors?.email?.[0] || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h1 className="h4 mb-3">Login</h1>
            {error && <div className="alert alert-danger py-2">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" name="email" required className="form-control"
                  value={form.email} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input type="password" name="password" required className="form-control"
                  value={form.password} onChange={handleChange} />
              </div>
              <button className="btn btn-primary w-100" disabled={submitting}>
                {submitting ? 'Logging in…' : 'Login'}
              </button>
            </form>

            <p className="small text-center mt-3 mb-0">
              New here? <Link href="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}