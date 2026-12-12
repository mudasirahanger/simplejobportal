import { storageUrl } from '@/lib/format';

export default function CompanyLogo({ company, size = 56 }) {
  const url = storageUrl(company?.logo);

  if (url) {
    return <img src={url} alt={company.name} width={size} height={size} className="rounded border object-fit-cover" />;
  }
  return (
    <div
      className="rounded bg-primary text-white d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
      style={{ width: size, height: size, fontSize: size / 2.5 }}
    >
      {company?.name?.[0] ?? '?'}
    </div>
  );
}