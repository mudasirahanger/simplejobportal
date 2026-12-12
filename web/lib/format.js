export const JOB_TYPES = {
  full_time: 'Full Time',
  part_time: 'Part Time',
  contract: 'Contract',
  internship: 'Internship',
  remote: 'Remote',
};

export const STATUS_BADGE = {
  pending: 'secondary',
  reviewed: 'info',
  shortlisted: 'success',
  rejected: 'danger',
};

export function formatSalary(min, max) {
  if (!min && !max) return 'Salary not disclosed';
  const f = (n) => '₹' + Number(n).toLocaleString('en-IN');
  if (min && max) return `${f(min)} – ${f(max)}`;
  return min ? `From ${f(min)}` : `Up to ${f(max)}`;
}

export const formatDate = (d) => new Date(d).toLocaleDateString('en-IN');

export const storageUrl = (path) =>
  path ? `${process.env.NEXT_PUBLIC_STORAGE_URL}/${path}` : null;