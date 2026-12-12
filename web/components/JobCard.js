import Link from 'next/link';
import CompanyLogo from './CompanyLogo';
import { JOB_TYPES, formatSalary, formatDate } from '@/lib/format';

export default function JobCard({ job }) {
  return (
    <div className="card mb-3 shadow-sm">
      <div className="card-body d-flex gap-3">
        <CompanyLogo company={job.company} />
        <div className="flex-grow-1">
          <h5 className="card-title mb-1">
            <Link href={`/jobs/${job.uuid}`} className="text-decoration-none stretched-link">{job.title}</Link>
          </h5>
          <div className="text-muted small mb-2">{job.company?.name} · {job.location}</div>
          <span className="badge bg-primary-subtle text-primary-emphasis me-2">{JOB_TYPES[job.type]}</span>
          {job.category && (
            <span className="badge bg-secondary-subtle text-secondary-emphasis me-2">{job.category.name}</span>
          )}
          <span className="small text-success fw-semibold">{formatSalary(job.salary_min, job.salary_max)}</span>
        </div>
        <div className="text-muted small text-nowrap">{formatDate(job.created_at)}</div>
      </div>
    </div>
  );
}