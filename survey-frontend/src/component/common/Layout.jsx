import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const Layout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      <main className="flex-grow w-full max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24 transition-all duration-300">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-500 text-sm mt-auto">
        &copy; {new Date().getFullYear()} Survey Form Management System. All rights reserved.
      </footer>
    </div>
  );
};

export default Layout;
