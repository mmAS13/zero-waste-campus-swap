export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  // Show a window of up to 5 page numbers around the current page
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const numbers = [];
  for (let i = start; i <= end; i += 1) numbers.push(i);

  return (
    <nav aria-label="Pagination" className="mt-4">
      <ul className="pagination justify-content-center zw-pagination mb-0">
        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
          <button type="button" className="page-link" onClick={() => onChange(page - 1)}>
            <i className="bi bi-chevron-left" />
          </button>
        </li>
        {numbers.map((n) => (
          <li key={n} className={`page-item ${n === page ? 'active' : ''}`}>
            <button type="button" className="page-link" onClick={() => onChange(n)}>
              {n}
            </button>
          </li>
        ))}
        <li className={`page-item ${page === pages ? 'disabled' : ''}`}>
          <button type="button" className="page-link" onClick={() => onChange(page + 1)}>
            <i className="bi bi-chevron-right" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
