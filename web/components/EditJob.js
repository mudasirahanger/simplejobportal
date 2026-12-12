'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { api } from '@/lib/api';
import JobForm from './JobForm';
import Spinner from './Spinner';

export default function EditJob({ id }) {
  const { token } = useAuth();
  const { ready } = useRequireAuth('employer');
  const router = useRouter();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (ready) api(`/jobs/${id}`).then(setJob).catch((e) => setError(e.message));
  }, [ready, id]);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!ready || !job) return <Spinner />;

  const updateJob = async (data) => {
    await api(`/jobs/${id}`, { method: 'PUT', token, body: data });
    router.push('/employer');
  };

  return (
    <>
      <h1 className="h4 mb-3">Edit job</h1>
      <JobForm initial={job} submitLabel="Save changes" onSubmit={updateJob} />
    </>
  );
}