import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

// Layout component: every page is rendered inside <Outlet /> between the navbar and footer
const Layout = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        DineSync © {new Date().getFullYear()} · MERN Stack Project
      </footer>
    </div>
  );
};

export default Layout;
