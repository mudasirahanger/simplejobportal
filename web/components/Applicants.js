'use client';

import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { api } from '@/lib/api';
import { STATUS_BADGE, formatDate } from '@/lib/format';
import Spinner from './Spinner';

const STATUSES = ['pending', 'reviewed', 'shortlisted', 'rejected'];

export default function Applicants({ jobId }) {
  const { token } = useAuth();
  const { ready } = useRequireAuth('employer');
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState(null);
  const [openLetter, setOpenLetter] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready) return;
    Promise.all([api(`/jobs/${jobId}`), api(`/jobs/${jobId}/applications`, { token })])
      .then(([j, a]) => {
        setJob(j);
        setApplications(a);
      })
      .catch((e) => setError(e.message));
  }, [ready, jobId, token]);

  const changeStatus = async (application, status) => {
    try {
      await api(`/applications/${application.id}/status`, { method: 'PATCH', token, body: { status } });
      setApplications((list) => list.map((a) => (a.id === application.id ? { ...a, status } : a)));
    } catch (e) {
      setError(e.message);
    }
  };

  // The resume route needs the token, so we fetch it as a file (blob) and trigger a download
  const downloadResume = async (application) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${application.id}/resume`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return setError('Could not download the resume.');

    const blob = await res.blob();
    const ext = {
      'application/pdf': 'pdf',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    }[blob.type] ?? 'pdf';

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resume-${application.user.name.replace(/\s+/g, '-')}.${ext}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!ready || !applications) return <Spinner />;

  return (
    <>
      <Link href="/employer" className="small">← Back to dashboard</Link>
      <h1 className="h4 mt-2 mb-1">Applicants: {job.title}</h1>
      <p className="text-muted small mb-3">{applications.length} application(s)</p>

      {applications.length === 0 ? (
        <div className="alert alert-info">No one has applied yet.</div>
      ) : (
        <div className="table-responsive">
          <table className="table bg-white shadow-sm align-middle">
            <thead className="table-light">
              <tr><th>Candidate</th><th>Applied</th><th>Status</th><th className="text-end">Actions</th></tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <Fragment key={a.id}>
                  <tr>
                    <td>
                      <div className="fw-semibold">{a.user.name}</div>
                      <a href={`mailto:${a.user.email}`} className="small">{a.user.email}</a>
                    </td>
                    <td>{formatDate(a.created_at)}</td>
                    <td style={{ minWidth: 150 }}>
                      <select value={a.status} onChange={(e) => changeStatus(a, e.target.value)}
                        className={`form-select form-select-sm border-${STATUS_BADGE[a.status]} text-capitalize`}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="text-end text-nowrap">
                      {a.cover_letter && (
                        <button className="btn btn-sm btn-outline-secondary me-1"
                          onClick={() => setOpenLetter(openLetter === a.id ? null : a.id)}>
                          Cover letter
                        </button>
                      )}
                      <button className="btn btn-sm btn-primary" onClick={() => downloadResume(a)}>Resume</button>
                    </td>
                  </tr>
                  {openLetter === a.id && (
                    <tr>
                      <td colSpan={4} className="bg-light small" style={{ whiteSpace: 'pre-line' }}>{a.cover_letter}</td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}