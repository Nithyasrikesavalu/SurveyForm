import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { 
  Users, CheckSquare, FileText, Activity, 
  ArrowUpRight, Download, Plus 
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell
} from "recharts";
import StatsCard from "./StatsCard";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const Dashboard = () => {
  const [stats, setStats] = useState({ totalSurveys: 0, activeSurveys: 0, totalResponses: 0, registeredUsers: 0 });
  const [analytics, setAnalytics] = useState({ trendData: [], departmentCounts: {}, locationCounts: {}, completionData: [] });
  const [recentResponses, setRecentResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      
      const [statsRes, analyticsRes, reportsRes] = await Promise.all([
        axios.get("http://localhost:3000/api/admin/dashboard", { headers }),
        axios.get("http://localhost:3000/api/admin/analytics", { headers }),
        axios.get("http://localhost:3000/api/admin/reports", { headers })
      ]);

      setStats(statsRes.data);
      setAnalytics(analyticsRes.data);
      setRecentResponses(reportsRes.data.slice(0, 5));
    } catch (err) {
      console.error(err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Socket.io for real-time updates
    const socket = io("http://localhost:3000");
    socket.on("new_response", (data) => {
      fetchDashboardData();
      toast.success("New survey response received!", { icon: '🔔' });
    });

    return () => socket.disconnect();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  // Formatting Pie Chart Data
  const COLORS = ['#10b981', '#cbd5e1', '#3b82f6', '#f59e0b', '#ef4444'];
  const deptData = Object.keys(analytics.departmentCounts || {}).map(key => ({ name: key, value: analytics.departmentCounts[key] }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time statistics from MongoDB.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/reports" className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <Download className="w-4 h-4" /> View Reports
          </Link>
          <Link to="/surveys" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
            <Plus className="w-4 h-4" /> Build Survey
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Survey Fields" 
          value={stats.totalSurveys.toString()} 
          icon={FileText} 
          trend={0} 
          trendUp={true} 
          description="dynamic fields"
          colorClass="text-blue-600"
          bgClass="bg-blue-100"
        />
        <StatsCard 
          title="Active Forms" 
          value={stats.activeSurveys.toString()} 
          icon={Activity} 
          trend={0} 
          trendUp={true} 
          description="templates"
          colorClass="text-emerald-600"
          bgClass="bg-emerald-100"
        />
        <StatsCard 
          title="Total Responses" 
          value={stats.totalResponses.toString()} 
          icon={CheckSquare} 
          trend={12} 
          trendUp={true} 
          description="submissions"
          colorClass="text-purple-600"
          bgClass="bg-purple-100"
        />
        <StatsCard 
          title="Registered Users" 
          value={stats.registeredUsers.toString()} 
          icon={Users} 
          trend={5} 
          trendUp={true} 
          description="total accounts"
          colorClass="text-orange-600"
          bgClass="bg-orange-100"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Area Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800">Response Trend (Last 7 Days)</h3>
          </div>
          <div style={{ width: '100%', height: 288 }}>
            <ResponsiveContainer width="100%" height={288}>
              <AreaChart data={analytics.trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorResponses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="responses" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorResponses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart / Dept Stats */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800">Department Wise Responses</h3>
          </div>
          <div style={{ width: '100%', height: 288 }}>
            {deptData.length > 0 ? (
              <ResponsiveContainer width="100%" height={288}>
                <PieChart>
                  <Pie data={deptData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {deptData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center text-slate-400" style={{ height: 288 }}>
                No department data yet — add a field with "department" in the name!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity / Responses Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-lg font-bold text-slate-800">Recent Responses</h3>
          <Link to="/reports" className="text-sm font-medium text-blue-600 hover:text-blue-700">View All</Link>
        </div>
        
        {recentResponses.length === 0 ? (
          <div className="p-10 text-center text-slate-500">No responses found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentResponses.map((res) => (
                  <tr key={res._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                          {res.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{res.userName}</p>
                          <p className="text-xs text-slate-500">{res.userEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(res.submittedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
