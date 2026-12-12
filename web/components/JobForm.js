'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { JOB_TYPES } from '@/lib/format';
import Spinner from './Spinner';

export default function JobForm({ initial = {}, onSubmit, submitLabel }) {
  const [categories, setCategories] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/categories').then(setCategories);
  }, []);

  // Wait for categories so the <select> can show the saved category
  if (!categories) return <Spinner />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage('');

    const data = Object.fromEntries(new FormData(e.target));
    for (const key of ['category_id', 'salary_min', 'salary_max', 'deadline']) {
      if (data[key] === '') data[key] = null; // empty input → null for Laravel
    }

    try {
      await onSubmit(data);
    } catch (err) {
      setErrors(err.errors);
      setMessage(err.message);
      setSaving(false);
    }
  };

  const cls = (name, base = 'form-control') => `${base} ${errors[name] ? 'is-invalid' : ''}`;
  const feedback = (name) => <div className="invalid-feedback">{errors[name]?.[0]}</div>;

  return (
    <form onSubmit={handleSubmit} className="card card-body shadow-sm">
      {message && <div className="alert alert-danger py-2">{message}</div>}

      <div className="row g-3">
        <div className="col-md-8">
          <label className="form-label">Job title</label>
          <input name="title" required defaultValue={initial.title} className={cls('title')} />
          {feedback('title')}
        </div>
        <div className="col-md-4">
          <label className="form-label">Location</label>
          <input name="location" required defaultValue={initial.location} className={cls('location')} />
          {feedback('location')}
        </div>

        <div className="col-md-4">
          <label className="form-label">Job type</label>
          <select name="type" required defaultValue={initial.type ?? 'full_time'} className={cls('type', 'form-select')}>
            {Object.entries(JOB_TYPES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {feedback('type')}
        </div>
        <div className="col-md-4">
          <label className="form-label">Category</label>
          <select name="category_id" defaultValue={initial.category_id ?? ''} className={cls('category_id', 'form-select')}>
            <option value="">— Select —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {feedback('category_id')}
        </div>
        <div className="col-md-4">
          <label className="form-label">Application deadline</label>
          <input type="date" name="deadline" defaultValue={initial.deadline?.slice(0, 10)} className={cls('deadline')} />
          {feedback('deadline')}
        </div>

        <div className="col-md-6">
          <label className="form-label">Min salary (₹/month)</label>
          <input type="number" name="salary_min" min="0" defaultValue={initial.salary_min ?? ''} className={cls('salary_min')} />
          {feedback('salary_min')}
        </div>
        <div className="col-md-6">
          <label className="form-label">Max salary (₹/month)</label>
          <input type="number" name="salary_max" min="0" defaultValue={initial.salary_max ?? ''} className={cls('salary_max')} />
          {feedback('salary_max')}
        </div>

        <div className="col-12">
          <label className="form-label">Job description</label>
          <textarea name="description" rows={8} required defaultValue={initial.description} className={cls('description')} />
          {feedback('description')}
        </div>
      </div>

      <div className="mt-3 d-flex gap-2">
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
        <Link href="/employer" className="btn btn-outline-secondary">Cancel</Link>
      </div>
    </form>
  );
}