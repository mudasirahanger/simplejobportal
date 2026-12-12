'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { api } from '@/lib/api';
import JobForm from '@/components/JobForm';
import Spinner from '@/components/Spinner';

export default function NewJobPage() {
  const { token } = useAuth();
  const { ready } = useRequireAuth('employer');
  const router = useRouter();

  if (!ready) return <Spinner />;

  const createJob = async (data) => {
    await api('/jobs', { method: 'POST', token, body: data });
    router.push('/employer');
  };

  return (
    <>
      <h1 className="h4 mb-3">Post a new job</h1>
      <JobForm submitLabel="Post job" onSubmit={createJob} />
    </>
  );
}