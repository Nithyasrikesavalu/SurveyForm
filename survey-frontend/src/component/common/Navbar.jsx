import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Menu, X, Bell, LogOut, Settings, BarChart2, Users, FileText, CheckSquare, LayoutDashboard, Check } from "lucide-react";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const token = localStorage.getItem("token");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch notifications only if the user is an admin
  useEffect(() => {
    if (user?.role === "admin" && token) {
      const fetchNotifications = async () => {
        try {
          const res = await axios.get("http://localhost:3000/api/notifications", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setNotifications(res.data);
          setUnreadCount(res.data.filter(n => !n.read).length);
        } catch (error) {
          console.error("Failed to fetch notifications:", error);
        }
      };

      fetchNotifications();
      // Optional: Polling every 30 seconds for new notifications
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user?.role, token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
    window.location.reload();
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`http://localhost:3000/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Update local state
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put(`http://localhost:3000/api/notifications/read-all`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Update local state
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const adminNavLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Survey Builder", path: "/surveys", icon: FileText },
    { name: "Users", path: "/users", icon: Users },
    { name: "Reports", path: "/reports", icon: BarChart2 },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const studentNavLinks = [
    { name: "Dashboard", path: "/student-dashboard", icon: LayoutDashboard },
    { name: "My Surveys", path: "/", icon: FileText },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const navLinks = user?.role === "admin" ? adminNavLinks : (user?.role === "student" ? studentNavLinks : []);

  const renderNavLinks = (isMobile = false) => {
    return navLinks.map((link) => {
      const isActive = location.pathname === link.path;
      const Icon = link.icon;
      return (
        <Link
          key={link.name}
          to={link.path}
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            isActive
              ? "bg-blue-50 text-blue-700"
              : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
          } ${isMobile ? "w-full" : ""}`}
        >
          <Icon className={`w-4 h-4 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
          {link.name}
        </Link>
      );
    });
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? "bg-white/90 backdrop-blur-md shadow-md py-3" : "bg-white py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          {/* Left side: Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-xl shadow-sm">
              S
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight leading-none text-slate-900">
                Survey<span className="text-blue-600">Flow</span>
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-slate-400 leading-none mt-0.5 uppercase">
                {user?.role === "admin" ? "Admin Panel" : "Student Portal"}
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation (Admin/Student) */}
          {user && (
            <div className="hidden lg:flex items-center space-x-1">
              {renderNavLinks()}
            </div>
          )}

          {/* Right side: Profile & Actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {/* Notification Dropdown (Only for Admin) */}
                {user.role === "admin" && (
                  <div className="relative">
                    <button 
                      onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
                      className="hidden sm:flex relative p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full border border-white text-[10px] font-bold text-white flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>

                    {notificationDropdownOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-40" 
                          onClick={() => setNotificationDropdownOpen(false)}
                        ></div>
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
                            <h3 className="text-sm font-bold text-slate-800">Notifications</h3>
                            {unreadCount > 0 && (
                              <button 
                                onClick={markAllAsRead}
                                className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                              >
                                Mark all read
                              </button>
                            )}
                          </div>
                          
                          <div className="max-h-[300px] overflow-y-auto">
                            {notifications.length === 0 ? (
                              <div className="p-4 text-center text-sm text-slate-500">
                                No new notifications
                              </div>
                            ) : (
                              <div className="divide-y divide-slate-50">
                                {notifications.map((notif) => (
                                  <div 
                                    key={notif._id} 
                                    className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer ${!notif.read ? 'bg-blue-50/30' : ''}`}
                                    onClick={() => !notif.read && markAsRead(notif._id)}
                                  >
                                    <div className="flex gap-3">
                                      <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${!notif.read ? 'bg-blue-600' : 'bg-transparent'}`}></div>
                                      <div>
                                        <p className={`text-sm ${!notif.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                                          {notif.title}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                          {notif.message}
                                        </p>
                                        <p className="text-[10px] font-semibold text-slate-400 mt-2 uppercase tracking-wider">
                                          {new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-blue-300 hover:bg-slate-50 transition-all"
                  >
                    <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-sm">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <span className="text-sm font-medium text-slate-700 hidden sm:block">
                      {user.name || "User"}
                    </span>
                  </button>

                  {profileDropdownOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setProfileDropdownOpen(false)}
                      ></div>
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 z-50 py-2">
                        <div className="px-4 py-2 border-b border-slate-100 mb-1">
                          <p className="text-sm font-semibold text-slate-800 truncate">{user.name || "User"}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email || "user@example.com"}</p>
                        </div>
                        <Link 
                          to="/settings"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 w-full text-left"
                        >
                          <Settings className="w-4 h-4" /> Settings
                        </Link>
                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            handleLogout();
                          }}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left mt-1"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Mobile Menu Toggle */}
                <button
                  className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-5 py-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm shadow-blue-200 transition-all"
                >
                  Sign Up
                </Link>
                <Link
                  to="/admin"
                  className="px-3 py-2 text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors ml-2 border-l border-slate-200"
                >
                  Admin
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && user && (
        <div className="lg:hidden bg-white border-t border-slate-100 absolute top-full left-0 w-full shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {renderNavLinks(true)}
          </div>
        </div>
      )}
      
      {/* Mobile Menu for non-logged in */}
      {mobileMenuOpen && !user && (
        <div className="sm:hidden bg-white border-t border-slate-100 absolute top-full left-0 w-full shadow-lg">
          <div className="px-4 py-4 flex flex-col gap-3">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="px-5 py-2.5 text-center text-sm font-semibold text-slate-600 bg-slate-50 rounded-lg"
            >
              Login
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="px-5 py-2.5 text-center text-sm font-semibold text-white bg-blue-600 rounded-lg"
            >
              Sign Up
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="px-5 py-2.5 text-center text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-lg"
            >
              Admin Login
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
