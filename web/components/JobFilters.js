'use client';

import { useRouter } from 'next/navigation';
import { JOB_TYPES } from '@/lib/format';

export default function JobFilters({ categories, initial }) {
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(e.target)) {
      if (value) params.set(key, value);
    }
    router.push(`/?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="card card-body shadow-sm mb-4">
      <div className="row g-2">
        <div className="col-md-4">
          <input name="search" defaultValue={initial.search} className="form-control" placeholder="Job title or keyword" />
        </div>
        <div className="col-md-3">
          <input name="location" defaultValue={initial.location} className="form-control" placeholder="Location" />
        </div>
        <div className="col-md-2">
          <select name="type" defaultValue={initial.type ?? ''} className="form-select">
            <option value="">All types</option>
            {Object.entries(JOB_TYPES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <select name="category" defaultValue={initial.category ?? ''} className="form-select">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="col-md-1 d-grid">
          <button className="btn btn-primary">Search</button>
        </div>
      </div>
    </form>
  );
}