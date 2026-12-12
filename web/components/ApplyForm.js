'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

export default function ApplyForm({ jobId, isOpen }) {
  const { user, token, loading } = useAuth();
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;

  if (!isOpen) {
    return <div className="alert alert-secondary">This job is no longer accepting applications.</div>;
  }
  if (!user) {
    return (
      <div className="card card-body shadow-sm">
        <p className="mb-2">Log in as a candidate to apply.</p>
        <Link href="/login" className="btn btn-primary">Login to apply</Link>
      </div>
    );
  }
  if (user.role !== 'candidate') {
    return <div className="alert alert-info">Only candidates can apply to jobs.</div>;
  }
  if (message.type === 'success') {
    return (
      <div className="alert alert-success">
        {message.text} <Link href="/candidate/applications">View my applications</Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage({ type: '', text: '' });
    try {
      await api(`/jobs/${jobId}/apply`, { method: 'POST', token, body: new FormData(e.target) });
      setMessage({ type: 'success', text: 'Application submitted!' });
    } catch (err) {
      setErrors(err.errors);
      setMessage({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card card-body shadow-sm">
      <h2 className="h6 mb-3">Apply for this job</h2>
      {message.type === 'danger' && <div className="alert alert-danger py-2">{message.text}</div>}

      <div className="mb-3">
        <label className="form-label">Resume (PDF, DOC, DOCX – max 5MB)</label>
        <input type="file" name="resume" accept=".pdf,.doc,.docx" required
          className={`form-control ${errors.resume ? 'is-invalid' : ''}`} />
        <div className="invalid-feedback">{errors.resume?.[0]}</div>
      </div>

      <div className="mb-3">
        <label className="form-label">Cover letter (optional)</label>
        <textarea name="cover_letter" rows={4} className="form-control" />
      </div>

      <button className="btn btn-primary w-100" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  );
}