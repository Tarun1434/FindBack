import { FiSearch, FiX } from 'react-icons/fi';

const SearchBar = ({
  value,
  onChange,
  onSearch,
  placeholder = 'Search by item name, description, or location...',
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex-1">
      <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-24 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            if (onSearch) onSearch('');
          }}
          className="absolute right-[4.5rem] top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
          aria-label="Clear search"
        >
          <FiX className="w-4 h-4" />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-md text-xs font-medium bg-blue-900 text-white hover:bg-blue-800 transition-colors cursor-pointer"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
