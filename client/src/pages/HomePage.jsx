import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiCheckCircle,
  FiAlertCircle,
  FiArrowRight,
  FiPlusCircle,
  FiSearch,
  FiShield,
} from 'react-icons/fi';
import api, { itemAPI } from '../services/api';
import ItemGrid from '../components/items/ItemGrid';
import SearchBar from '../components/items/SearchBar';

const HomePage = () => {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [recentItems, setRecentItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [dbStatus, setDbStatus] = useState('checking');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [healthRes, itemsRes] = await Promise.all([
          api.get('/health'),
          itemAPI.getAll({ limit: 3, sort: 'newest_reported' }),
        ]);
        setDbStatus(healthRes.data?.database || 'unknown');
        setRecentItems(itemsRes.data?.items || []);
      } catch {
        setDbStatus('unavailable');
      } finally {
        setLoadingItems(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 shadow-sm">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 mb-4">
          <FiShield className="w-3.5 h-3.5" />
          Smart Lost &amp; Found Platform
        </span>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 tracking-tight">
          Lost It? Report It. <span className="text-blue-900">Found It? Return It.</span>
        </h1>
        <p className="text-slate-600 max-w-2xl mb-6 leading-relaxed">
          Report lost belongings, post items you have found, search by category or location, and keep private ownership evidence secure until verification.
        </p>

        <div className="max-w-xl mb-6">
          <SearchBar
            value={heroSearch}
            onChange={setHeroSearch}
            onSearch={(query) =>
              navigate(query.trim() ? `/lost?search=${encodeURIComponent(query.trim())}` : '/lost')
            }
            placeholder="Search lost items (e.g. wallet, ID card, library)..."
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/report-lost"
            className="inline-flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
          >
            <FiAlertCircle className="w-4 h-4" />
            Report Lost Item
          </Link>
          <Link
            to="/report-found"
            className="inline-flex items-center gap-2 bg-green-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-green-800 transition-colors"
          >
            <FiCheckCircle className="w-4 h-4" />
            Report Found Item
          </Link>
          <Link
            to="/lost"
            className="inline-flex items-center gap-2 bg-white text-slate-800 border border-slate-300 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <FiSearch className="w-4 h-4" />
            Browse Reports
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-4">How FindBack Works</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              step: '1',
              title: 'Report an Item',
              desc: 'Post lost or found item details, location, date, photo, and optional private proof notes.',
            },
            {
              step: '2',
              title: 'Search & Filter',
              desc: 'Quickly search reports by keyword, category, location, and latest date.',
            },
            {
              step: '3',
              title: 'Verify & Return',
              desc: 'Private identifying details remain hidden so ownership claims can be verified safely.',
            },
          ].map((item) => (
            <div key={item.step} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-900 text-white text-sm font-bold mb-3">
                {item.step}
              </span>
              <h3 className="text-base font-semibold text-slate-900 mb-1">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recently reported items */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Recently Reported Items</h2>
          <Link
            to="/lost"
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-900 hover:underline"
          >
            View all
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingItems ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            Loading recent reports...
          </div>
        ) : recentItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm text-slate-600 mb-4">
              {dbStatus === 'connected'
                ? 'No items have been reported yet. Submit the first lost or found report!'
                : 'Connect MongoDB Atlas to view live reported items.'}
            </p>
            <Link
              to="/report-lost"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800"
            >
              <FiPlusCircle className="w-4 h-4" />
              Report an Item
            </Link>
          </div>
        ) : (
          <ItemGrid items={recentItems} />
        )}
      </section>
    </div>
  );
};

export default HomePage;
