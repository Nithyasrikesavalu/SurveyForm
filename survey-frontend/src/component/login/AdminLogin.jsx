import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, LayoutDashboard, Database, PieChart, ShieldCheck, ArrowRight } from "lucide-react";
import axios from "axios";
import Swal from "sweetalert2";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:3000/api/auth/login", { email, password });
      
      if (res.data.user.role !== "admin") {
        Swal.fire({
          title: 'Access Denied',
          text: 'You do not have administrative privileges.',
          icon: 'error',
          confirmButtonColor: '#2563eb',
          customClass: { popup: 'rounded-2xl' }
        });
        setLoading(false);
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      
      navigate("/dashboard");
      window.location.reload();
      
    } catch (err) {
      Swal.fire({
        title: 'Login Failed',
        text: err.response?.data?.message || "Invalid administrative credentials",
        icon: 'error',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-900 font-sans">
      
      {/* Left Panel: Branding & Features (Admin Theme) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white overflow-hidden p-12 flex-col justify-between border-r border-white/5">
        
        {/* Decorative Background Elements */}
        <div className="absolute top-[10%] left-[20%] w-[600px] h-[600px] rounded-full bg-indigo-600/10 blur-[120px] mix-blend-screen pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[100px] mix-blend-screen pointer-events-none"></div>

        <div className="relative z-10 animate-in fade-in slide-in-from-left-8 duration-700">
          <Link to="/" className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer">
            <div className="w-8 h-8 bg-indigo-500 text-white rounded-lg flex items-center justify-center font-bold text-lg shadow-sm">
              S
            </div>
            <span className="font-bold tracking-tight text-white">Survey<span className="text-indigo-400">Flow</span></span>
          </Link>

          <div className="mt-16">
            <div className="inline-block px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-xs font-bold uppercase tracking-widest text-indigo-300 mb-6">
              Administrative Console
            </div>
            <h1 className="text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white to-indigo-200">
              Welcome Back,<br/>Administrator
            </h1>
            <p className="text-indigo-200/80 text-lg max-w-md leading-relaxed mb-12">
              Manage student records, survey responses, and institutional insights from one centralized dashboard designed for efficient educational administration.
            </p>

            <div className="space-y-6">
              {[
                { icon: LayoutDashboard, text: "Monitor Survey Responses" },
                { icon: Database, text: "Manage Student Records" },
                { icon: PieChart, text: "Analytics & Reports" },
                { icon: ShieldCheck, text: "Secure Administrative Access" }
              ].map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <div key={idx} className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-sm max-w-md hover:bg-white/10 transition-all">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-indigo-50">{feature.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
          <p className="text-sm font-medium text-indigo-200/50 max-w-md leading-relaxed">
            Empowering educational institutions with smarter student data management, survey analytics, and reporting solutions.
          </p>
        </div>
      </div>

      {/* Right Panel: Admin Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden bg-slate-50">
        
        {/* Mobile Background Blob */}
        <div className="lg:hidden absolute top-0 right-0 w-full h-full bg-slate-900 overflow-hidden -z-10">
          <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-indigo-600/30 rounded-full mix-blend-screen blur-3xl opacity-50"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-600/30 rounded-full mix-blend-screen blur-3xl opacity-50"></div>
        </div>

        <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
          
          <div className="text-center lg:text-left mb-10">
            <div className="lg:hidden flex justify-center mb-6">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center font-bold text-2xl shadow-lg">
                S
              </div>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 lg:text-slate-900 tracking-tight lg:hidden text-white">System Access</h2>
            <h2 className="hidden lg:block text-3xl font-bold text-slate-900 tracking-tight">System Access</h2>
            <p className="text-indigo-200 lg:text-slate-500 mt-2">Enter your administrative credentials.</p>
          </div>

          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-2xl shadow-indigo-900/10 border border-slate-200/60">
            <form onSubmit={handleAdminLogin} className="space-y-6">
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium text-slate-900 placeholder-slate-400" 
                    placeholder="admin@university.edu"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    className="w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium text-slate-900 placeholder-slate-400" 
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input 
                      type="checkbox" 
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded bg-white checked:bg-indigo-600 checked:border-indigo-600 transition-all"
                    />
                    <div className="absolute text-white opacity-0 peer-checked:opacity-100 pointer-events-none">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">Remember Me</span>
                </label>

                <Link to="/forgot-password" state={{ returnTo: "/admin" }} className="text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                  Forgot Password?
                </Link>
              </div>

              <button 
                type="submit" 
                disabled={loading || !email || !password}
                className="w-full flex justify-center items-center gap-2 py-4 px-4 bg-indigo-600 text-white rounded-2xl text-sm font-bold hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-70 disabled:cursor-not-allowed group"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    Secure Login <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 text-center lg:hidden">
            <Link to="/login" className="text-sm font-bold text-indigo-300 hover:text-white transition-colors">
              Student Login
            </Link>
          </div>
          <div className="mt-8 text-center hidden lg:block">
            <Link to="/login" className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">
              Return to Student Login
            </Link>
          </div>

        </div>
      </div>
      
    </div>
  );
};

export default AdminLogin;
