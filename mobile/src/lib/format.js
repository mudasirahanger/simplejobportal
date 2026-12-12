import { COLORS } from './theme';

export const JOB_TYPES = {
  full_time: 'Full Time',
  part_time: 'Part Time',
  contract: 'Contract',
  internship: 'Internship',
  remote: 'Remote',
};

export const STATUS_COLORS = {
  pending: COLORS.muted,
  reviewed: COLORS.info,
  shortlisted: COLORS.success,
  rejected: COLORS.danger,
};

export function formatSalary(min, max) {
  if (!min && !max) return 'Salary not disclosed';
  const f = (n) => '₹' + Number(n).toLocaleString('en-IN');
  if (min && max) return `${f(min)} – ${f(max)}`;
  return min ? `From ${f(min)}` : `Up to ${f(max)}`;
}

export const formatDate = (d) => new Date(d).toLocaleDateString('en-IN');

export const storageUrl = (path) =>
  path ? `${process.env.EXPO_PUBLIC_STORAGE_URL}/${path}` : null;

// Builds "a=1&b=2" (skips empty values). Simpler and safer than URLSearchParams in React Native.
export const toQuery = (params) =>
  Object.entries(params)
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');