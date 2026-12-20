export const ITEM_CATEGORIES = [
  'Electronics',
  'Accessories',
  'Documents',
  'Clothing',
  'Bags',
  'Books',
  'Keys',
  'Other',
];

export const ITEM_STATUSES = ['open', 'matched', 'claimed', 'returned', 'closed'];

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest Date' },
  { value: 'oldest', label: 'Oldest Date' },
  { value: 'newest_reported', label: 'Recently Reported' },
];

export const STATUS_BADGE_CLASSES = {
  open: 'bg-blue-50 text-blue-800 border-blue-200',
  matched: 'bg-amber-50 text-amber-800 border-amber-200',
  claimed: 'bg-orange-50 text-orange-800 border-orange-200',
  returned: 'bg-green-50 text-green-800 border-green-200',
  closed: 'bg-slate-100 text-slate-700 border-slate-300',
};

export const formatDate = (dateValue) => {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};
