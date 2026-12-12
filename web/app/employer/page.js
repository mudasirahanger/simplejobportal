'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { api } from '@/lib/api';
import { JOB_TYPES, formatDate } from '@/lib/format';
import Spinner from '@/components/Spinner';

export default function EmployerDashboard() {
  const { token } = useAuth();
  const { ready } = useRequireAuth('employer');
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [c, j] = await Promise.all([
      api('/company', { token }),
      api('/employer/jobs', { token }),
    ]);
    setCompany(c);
    setJobs(j);
  }, [token]);

  useEffect(() => {
    if (ready) load().catch((e) => setError(e.message));
  }, [ready, load]);

  const toggleStatus = async (job) => {
    const status = job.status === 'open' ? 'closed' : 'open';
    try {
      await api(`/jobs/${job.uuid}`, { method: 'PUT', token, body: { status } });
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const removeJob = async (job) => {
    if (!confirm(`Delete "${job.title}"? All its applications will be deleted too.`)) return;
    try {
      await api(`/jobs/${job.uuid}`, { method: 'DELETE', token });
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!ready || jobs === null) return <Spinner />;

  const hasCompany = !!company?.id; // Laravel returns {} when there is no company
  const openJobs = jobs.filter((j) => j.status === 'open').length;
  const totalApplications = jobs.reduce((sum, j) => sum + j.applications_count, 0);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h4 mb-0">{hasCompany ? company.name : 'Employer Dashboard'}</h1>
        <div className="d-flex gap-2">
          <Link href="/employer/company" className="btn btn-outline-primary btn-sm">
            {hasCompany ? 'Edit company' : 'Create company'}
          </Link>
          {hasCompany && <Link href="/employer/jobs/new" className="btn btn-primary btn-sm">+ Post a job</Link>}
        </div>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {!hasCompany ? (
        <div className="alert alert-warning">
          Create your company profile before posting jobs. <Link href="/employer/company">Create it now</Link>
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {[
              ['Total jobs', jobs.length],
              ['Open jobs', openJobs],
              ['Applications', totalApplications],
            ].map(([label, value]) => (
              <div className="col-md-4" key={label}>
                <div className="card shadow-sm">
                  <div className="card-body">
                    <div className="text-muted small">{label}</div>
                    <div className="fs-3 fw-bold">{value}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {jobs.length === 0 ? (
            <div className="alert alert-info">
              No jobs yet. <Link href="/employer/jobs/new">Post your first job</Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover bg-white shadow-sm align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Job</th><th>Type</th><th>Status</th><th>Applicants</th><th>Posted</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.uuid}>
                      <td>
                        <Link href={`/jobs/${job.uuid}`}>{job.title}</Link>
                        <div className="small text-muted">{job.location}</div>
                      </td>
                      <td>{JOB_TYPES[job.type]}</td>
                      <td>
                        <span className={`badge bg-${job.status === 'open' ? 'success' : 'secondary'} text-capitalize`}>
                          {job.status}
                        </span>
                      </td>
                      <td>
                        <Link href={`/employer/jobs/${job.uuid}/applications`} className="btn btn-sm btn-outline-primary">
                          {job.applications_count} · View
                        </Link>
                      </td>
                      <td>{formatDate(job.created_at)}</td>
                      <td className="text-end text-nowrap">
                        <Link href={`/employer/jobs/${job.uuid}/edit`} className="btn btn-sm btn-outline-secondary me-1">Edit</Link>
                        <button className="btn btn-sm btn-outline-warning me-1" onClick={() => toggleStatus(job)}>
                          {job.status === 'open' ? 'Close' : 'Reopen'}
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => removeJob(job)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}