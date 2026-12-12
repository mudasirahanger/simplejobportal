'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '', role: 'candidate',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      await register(form);
      router.push('/');
    } catch (err) {
      setErrors(err.errors);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, type = 'text') => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input type={type} name={name} required value={form[name]} onChange={handleChange}
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`} />
      <div className="invalid-feedback">{errors[name]?.[0]}</div>
    </div>
  );

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h1 className="h4 mb-3">Create account</h1>

            <form onSubmit={handleSubmit}>
              <div className="btn-group w-100 mb-3">
                {['candidate', 'employer'].map((role) => (
                  <button key={role} type="button"
                    className={`btn ${form.role === role ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setForm({ ...form, role })}>
                    {role === 'candidate' ? "I'm looking for a job" : "I'm hiring"}
                  </button>
                ))}
              </div>

              {field('name', 'Full name')}
              {field('email', 'Email', 'email')}
              {field('password', 'Password (min 8 characters)', 'password')}
              {field('password_confirmation', 'Confirm password', 'password')}

              <button className="btn btn-primary w-100" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create account'}
              </button>
            </form>

            <p className="small text-center mt-3 mb-0">
              Already have an account? <Link href="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}