import { Suspense, cache } from 'react';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import ApplyForm from '@/components/ApplyForm';
import CompanyLogo from '@/components/CompanyLogo';
import { JOB_TYPES, formatSalary, formatDate } from '@/lib/format';

// cache() = one API call per request, shared by generateMetadata and the page
const getJob = cache(async (id) => {
  try {
    return await api(`/jobs/${id}`);
  } catch (e) {
    if (e.status === 404) notFound();
    throw e;
  }
});

export async function generateMetadata({ params }) {
  const { id } = await params;
  const job = await getJob(id);
  return {
    title: `${job.title} at ${job.company.name} | JobPortal`,
    description: job.description.slice(0, 155),
  };
}

export default function JobPage({ params }) {
  return (
    <Suspense fallback={<div className="text-center py-5"><div className="spinner-border text-primary" /></div>}>
      <JobDetails params={params} />
    </Suspense>
  );
}

async function JobDetails({ params }) {
  const { id } = await params;
  const job = await getJob(id);

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="d-flex gap-3 mb-3">
              <CompanyLogo company={job.company} size={64} />
              <div>
                <h1 className="h4 mb-1">{job.title}</h1>
                <div className="text-muted">{job.company.name} · {job.location}</div>
              </div>
            </div>

            <div className="mb-3">
              <span className="badge bg-primary-subtle text-primary-emphasis me-2">{JOB_TYPES[job.type]}</span>
              {job.category && (
                <span className="badge bg-secondary-subtle text-secondary-emphasis me-2">{job.category.name}</span>
              )}
              <span className="text-success fw-semibold">{formatSalary(job.salary_min, job.salary_max)}</span>
            </div>

            <h2 className="h6">Job description</h2>
            <p style={{ whiteSpace: 'pre-line' }}>{job.description}</p>

            <p className="small text-muted mb-0">
              Posted {formatDate(job.created_at)}
              {job.deadline && ` · Apply before ${formatDate(job.deadline)}`}
            </p>
          </div>
        </div>
      </div>

      <div className="col-lg-4">
        <ApplyForm jobId={job.uuid} isOpen={job.status === 'open'} />

        {job.company.description && (
          <div className="card shadow-sm mt-3">
            <div className="card-body">
              <h2 className="h6">About {job.company.name}</h2>
              <p className="small mb-0">{job.company.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}