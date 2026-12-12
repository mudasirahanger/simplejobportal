import { Suspense } from 'react';
import { api } from '@/lib/api';
import JobCard from '@/components/JobCard';
import JobFilters from '@/components/JobFilters';
import Pagination from '@/components/Pagination';
import JobListSkeleton from '@/components/JobListSkeleton';

// The page itself is static: it renders instantly
export default function HomePage({ searchParams }) {
  return (
    <>
      <h1 className="h3 mb-3">Find your next job</h1>
      <Suspense fallback={<JobListSkeleton />}>
        <JobResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

// The dynamic part: reads the URL and fetches from Laravel, inside Suspense
async function JobResults({ searchParams }) {
  const params = await searchParams;
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();

  const [jobs, categories] = await Promise.all([
    api(`/jobs?${query}`),
    api('/categories'),
  ]);

  return (
    <>
      <JobFilters categories={categories} initial={params} />
      <p className="text-muted small">{jobs.total} jobs found</p>

      {jobs.data.length === 0 ? (
        <div className="alert alert-info">No jobs match your search.</div>
      ) : (
        jobs.data.map((job) => <JobCard key={job.id} job={job} />)
      )}

      <Pagination current={jobs.current_page} last={jobs.last_page} params={params} />
    </>
  );
}