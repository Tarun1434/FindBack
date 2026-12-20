import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="max-w-md mx-auto text-center bg-white border border-slate-200 rounded-xl p-10 shadow-sm">
      <p className="text-5xl font-bold text-blue-900 mb-2">404</p>
      <h1 className="text-xl font-semibold text-slate-900 mb-2">Page Not Found</h1>
      <p className="text-sm text-slate-600 mb-6">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="inline-block bg-blue-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
};

export default NotFoundPage;
