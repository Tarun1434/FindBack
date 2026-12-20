import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>
      <footer className="bg-white border-t border-slate-200 py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>FindBack &copy; {new Date().getFullYear()} — Smart Lost &amp; Found Management Platform</p>
          <p>Built with MERN Stack for Frigga Cloud Labs Assessment</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
