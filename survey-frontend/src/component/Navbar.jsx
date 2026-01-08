import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-pink-50 shadow-md border-b border-pink-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        
      
        <h1 className="text-xl font-bold text-pink-600">
            Chocolate Survey
        </h1>

       
        <div className="flex gap-4">
          <Link
            to="/"
            className="text-pink-600 font-medium hover:text-white hover:bg-pink-500 px-3 py-1 rounded-lg transition"
          >
            Survey
          </Link>

          <Link
            to="/dashboard"
            className="text-pink-600 font-medium hover:text-white hover:bg-pink-500 px-3 py-1 rounded-lg transition"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
