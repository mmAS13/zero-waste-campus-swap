import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api/client';
import EmptyState from '../components/EmptyState';
import ItemCard from '../components/ItemCard';
import ItemFilters from '../components/ItemFilters';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import { CATEGORIES } from '../utils/constants';

const DEFAULTS = {
  search: '',
  category: '',
  condition: '',
  status: 'Available',
  type: '',
  sort: 'newest',
};

export default function Browse() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');

  const [filters, setFilters] = useState({
    ...DEFAULTS,
    category: CATEGORIES.includes(initialCategory) ? initialCategory : '',
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce the search box so we do not hit the API on every keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search.trim()), 350);
    return () => clearTimeout(t);
  }, [filters.search]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get('/items', {
        params: {
          search: debouncedSearch,
          category: filters.category,
          condition: filters.condition,
          status: filters.status,
          type: filters.type,
          sort: filters.sort,
          page,
          limit: 12,
        },
      })
      .then(({ data }) => {
        if (!active) return;
        setResult(data);
        setError('');
      })
      .catch((err) => active && setError(errMsg(err)))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [debouncedSearch, filters.category, filters.condition, filters.status, filters.type, filters.sort, page]);

  const handleFilters = (next) => {
    setFilters(next);
    setPage(1);
  };

  const clear = () => {
    setFilters(DEFAULTS);
    setPage(1);
  };

  const changePage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container page-pad">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="page-title mb-1">Browse items</h1>
          <p className="text-muted mb-0">
            {loading ? 'Searching...' : `${result.total} item${result.total === 1 ? '' : 's'} found`}
          </p>
        </div>
        <Link to="/items/new" className="btn btn-primary">
          <i className="bi bi-plus-circle me-2" />
          Post an item
        </Link>
      </div>

      <ItemFilters filters={filters} onChange={handleFilters} onClear={clear} />

      <div className="mt-4">
        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <Spinner label="Finding items..." />
        ) : result.items.length === 0 ? (
          <EmptyState
            icon="bi-search"
            title="No items match your filters"
            text="Try a different keyword or clear the filters to see everything."
          >
            <button type="button" className="btn btn-outline-primary" onClick={clear}>
              Clear filters
            </button>
          </EmptyState>
        ) : (
          <>
            <div className="row g-3">
              {result.items.map((item) => (
                <div key={item._id} className="col-6 col-md-4 col-xl-3">
                  <ItemCard item={item} />
                </div>
              ))}
            </div>
            <Pagination page={page} pages={result.pages} onChange={changePage} />
          </>
        )}
      </div>
    </div>
  );
}
