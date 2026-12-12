'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { api } from '@/lib/api';
import { STATUS_BADGE, formatDate } from '@/lib/format';

export default function MyApplicationsPage() {
  const { token } = useAuth();
  const { ready } = useRequireAuth('candidate');
  const [applications, setApplications] = useState(null);

  useEffect(() => {
    if (ready) api('/my-applications', { token }).then(setApplications);
  }, [ready, token]);

  if (!ready || !applications) {
    return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
  }

  return (
    <>
      <h1 className="h4 mb-3">My Applications</h1>

      {applications.length === 0 ? (
        <div className="alert alert-info">
          You haven't applied to any jobs yet. <Link href="/">Browse jobs</Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover bg-white shadow-sm align-middle">
            <thead className="table-light">
              <tr><th>Job</th><th>Company</th><th>Applied on</th><th>Status</th></tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.id}>
                  <td><Link href={`/jobs/${a.job.uuid}`}>{a.job.title}</Link></td>
                  <td>{a.job.company.name}</td>
                  <td>{formatDate(a.created_at)}</td>
                  <td>
                    <span className={`badge bg-${STATUS_BADGE[a.status]} text-capitalize`}>{a.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}