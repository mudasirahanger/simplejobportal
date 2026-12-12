import Link from 'next/link';

export default function Pagination({ current, last, params }) {
  if (last <= 1) return null;
  const href = (page) => `/?${new URLSearchParams({ ...params, page }).toString()}`;

  return (
    <nav>
      <ul className="pagination justify-content-center">
        <li className={`page-item ${current === 1 ? 'disabled' : ''}`}>
          <Link className="page-link" href={href(current - 1)}>Previous</Link>
        </li>
        {Array.from({ length: last }, (_, i) => i + 1).map((p) => (
          <li key={p} className={`page-item ${p === current ? 'active' : ''}`}>
            <Link className="page-link" href={href(p)}>{p}</Link>
          </li>
        ))}
        <li className={`page-item ${current === last ? 'disabled' : ''}`}>
          <Link className="page-link" href={href(current + 1)}>Next</Link>
        </li>
      </ul>
    </nav>
  );
}