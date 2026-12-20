import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiPlusCircle, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { itemAPI } from '../../services/api';
import SearchBar from './SearchBar';
import FilterPanel from './FilterPanel';
import ItemGrid from './ItemGrid';
import LoadingState from '../common/LoadingState';
import EmptyState from '../common/EmptyState';
import Alert from '../common/Alert';

const ItemListingView = ({ type, title, subtitle, reportLabel, reportPath }) => {
  const isLost = type === 'lost';
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [location, setLocation] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);

  const hasActiveFilters = Boolean(search || category || location || sort !== 'latest');

  // Debounce location filter so we don't call MongoDB Atlas on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setLocation(locationInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [locationInput]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        type,
        sort,
        page,
        limit: 9,
      };
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (location.trim()) params.location = location.trim();

      const response = await itemAPI.getAll(params);
      setItems(response.data.items);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load item reports. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [type, search, category, location, sort, page]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleSearch = (query) => {
    setSearch(query);
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput('');
    setSearch('');
    setCategory('');
    setLocationInput('');
    setLocation('');
    setSort('latest');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
        </div>

        <Link
          to={reportPath}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white shrink-0 transition-colors ${
            isLost ? 'bg-red-600 hover:bg-red-700' : 'bg-green-700 hover:bg-green-800'
          }`}
        >
          <FiPlusCircle className="w-4 h-4" />
          {reportLabel}
        </Link>
      </div>

      <div className="space-y-3">
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSearch={handleSearch}
          placeholder={`Search ${type} items by name, description, or location...`}
        />

        <FilterPanel
          category={category}
          location={locationInput}
          sort={sort}
          onCategoryChange={(val) => {
            setCategory(val);
            setPage(1);
          }}
          onLocationChange={(val) => {
            setLocationInput(val);
          }}
          onSortChange={(val) => {
            setSort(val);
            setPage(1);
          }}
          onReset={handleReset}
          hasActiveFilters={hasActiveFilters}
        />
      </div>

      {error && <Alert type="error" message={error} />}

      {loading ? (
        <LoadingState label={`Loading ${type} items...`} />
      ) : items.length === 0 ? (
        <EmptyState
          title={`No ${type} items found`}
          description={
            hasActiveFilters
              ? 'No reports matched your current search or filter settings.'
              : `No ${type} items have been reported yet. Be the first to submit a report.`
          }
          actionLabel={hasActiveFilters ? 'Reset Filters' : reportLabel}
          actionTo={hasActiveFilters ? undefined : reportPath}
          onAction={hasActiveFilters ? handleReset : undefined}
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-700">{items.length}</strong> of{' '}
              <strong className="text-slate-700">{pagination.total}</strong> {type} report
              {pagination.total === 1 ? '' : 's'}
            </span>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
          </div>

          <ItemGrid items={items} />

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={!pagination.hasPrevPage}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <FiChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <span className="text-sm text-slate-600">
                Page {pagination.page} / {pagination.totalPages}
              </span>

              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={!pagination.hasNextPage}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Next
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ItemListingView;
