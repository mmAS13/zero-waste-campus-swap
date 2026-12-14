import { CATEGORIES, CONDITIONS, SORT_OPTIONS, STATUSES, TYPES } from '../utils/constants';

export default function ItemFilters({ filters, onChange, onClear }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="filter-panel">
      <div className="input-group mb-3">
        <span className="input-group-text bg-white">
          <i className="bi bi-search text-muted" />
        </span>
        <input
          type="search"
          className="form-control"
          placeholder="Search textbooks, lab coats, calculators..."
          value={filters.search}
          onChange={set('search')}
        />
      </div>

      <div className="row g-2">
        <div className="col-6 col-md-4 col-lg-2">
          <label className="form-label small fw-semibold mb-1">Category</label>
          <select className="form-select form-select-sm" value={filters.category} onChange={set('category')}>
            <option value="">All</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <label className="form-label small fw-semibold mb-1">Condition</label>
          <select className="form-select form-select-sm" value={filters.condition} onChange={set('condition')}>
            <option value="">All</option>
            {CONDITIONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <label className="form-label small fw-semibold mb-1">Availability</label>
          <select className="form-select form-select-sm" value={filters.status} onChange={set('status')}>
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <label className="form-label small fw-semibold mb-1">Type</label>
          <select className="form-select form-select-sm" value={filters.type} onChange={set('type')}>
            <option value="">All</option>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="col-8 col-md-6 col-lg-3">
          <label className="form-label small fw-semibold mb-1">Sort by</label>
          <select className="form-select form-select-sm" value={filters.sort} onChange={set('sort')}>
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="col-4 col-md-2 col-lg-1 d-flex align-items-end">
          <button type="button" className="btn btn-sm btn-outline-secondary w-100" onClick={onClear}>
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
