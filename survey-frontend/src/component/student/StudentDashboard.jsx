import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, Clock, AlertCircle, ArrowRight, FileText, Activity } from "lucide-react";

const API = "http://localhost:3000";

const StudentDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalFields: 0,
    filledFields: 0,
    progress: 0,
    score: 0,
    status: "Pending", // "Pending", "Draft", "Submitted"
    lastUpdated: null,
  });

  const getHeaders = () => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        setLoading(true);
        const headers = getHeaders();

        // 1. Fetch template fields to know total fields expected
        const tplRes = await axios.get(`${API}/api/survey/template`, { headers });
        const fields = tplRes.data.fields || [];
        const totalFields = fields.length;

        // 2. Check for submitted survey
        const meRes = await axios.get(`${API}/api/survey/me`, { headers });
        let formData = {};
        let currentStatus = "Pending";
        let lastUpdated = null;

        if (meRes.data.response) {
          formData = meRes.data.response.answers || {};
          currentStatus = "Submitted";
          lastUpdated = meRes.data.response.submittedAt;
        } else {
          // 3. If no submission, check draft
          const draftRes = await axios.get(`${API}/api/survey/draft`, { headers });
          if (draftRes.data.draft && draftRes.data.draft.answers) {
            formData = draftRes.data.draft.answers || {};
            currentStatus = "Draft";
            lastUpdated = draftRes.data.draft.updatedAt;
          }
        }

        // Calculate filled fields
        let filledCount = 0;
        fields.forEach((field) => {
          const val = formData[field.name];
          if (val !== undefined && val !== null && val !== "") {
            filledCount++;
          }
        });

        const progressPercentage = totalFields === 0 ? 0 : Math.round((filledCount / totalFields) * 100);
        const profileScore = totalFields === 0 ? 0 : Math.round((filledCount / totalFields) * 1000);

        setStats({
          totalFields,
          filledFields: filledCount,
          progress: progressPercentage,
          score: profileScore,
          status: currentStatus,
          lastUpdated: lastUpdated,
        });

      } catch (error) {
        console.error("Error fetching progress:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  // Circular progress stroke calculation
  const circleRadius = 60;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circleCircumference - (stats.progress / 100) * circleCircumference;

  return (
    <div className="pb-12 max-w-5xl mx-auto px-4 sm:px-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
          <Activity className="w-8 h-8 text-blue-600" />
          Student Dashboard
        </h1>
        <p className="text-slate-500 mt-2">Track your profile completion and manage your details.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Progress Card */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
          <div className="p-8 sm:p-10 flex flex-col md:flex-row items-center gap-10">
            
            {/* Circular Progress */}
            <div className="relative flex items-center justify-center">
              <svg className="w-40 h-40 transform -rotate-90">
                {/* Background Circle */}
                <circle
                  cx="80"
                  cy="80"
                  r={circleRadius}
                  className="stroke-slate-100"
                  strokeWidth="12"
                  fill="none"
                />
                {/* Progress Circle */}
                <circle
                  cx="80"
                  cy="80"
                  r={circleRadius}
                  className={`transition-all duration-1000 ease-out ${
                    stats.progress === 100 ? "stroke-green-500" : "stroke-blue-600"
                  }`}
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circleCircumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-800">{stats.progress}%</span>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Complete</span>
              </div>
            </div>

            {/* Progress Details */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Profile Status</h2>
              
              {stats.progress === 100 ? (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-100 text-green-700 text-sm font-semibold mb-4">
                  <CheckCircle2 className="w-4 h-4" /> Ready for Placement
                </div>
              ) : stats.progress > 0 ? (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-100 text-yellow-700 text-sm font-semibold mb-4">
                  <Clock className="w-4 h-4" /> In Progress
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-100 text-red-700 text-sm font-semibold mb-4">
                  <AlertCircle className="w-4 h-4" /> Not Started
                </div>
              )}

              <p className="text-slate-600 leading-relaxed mb-6">
                You have filled in <strong className="text-slate-900">{stats.filledFields}</strong> out of <strong className="text-slate-900">{stats.totalFields}</strong> required fields. 
                {stats.progress < 100 && " Complete your profile to improve your placement opportunities."}
              </p>

              <Link 
                to="/" 
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-all hover:scale-105 active:scale-95 ${
                  stats.progress === 100 ? "bg-slate-800 hover:bg-slate-900 shadow-slate-200" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                }`}
              >
                {stats.status === "Submitted" ? "Review / Edit Profile" : "Continue Survey"}
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

          </div>
        </div>

        {/* Stats Column */}
        <div className="space-y-6">
          
          <div className="bg-white p-6 rounded-3xl shadow-lg shadow-slate-200/30 border border-slate-100">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Current Status</h3>
            <p className="text-xl font-bold text-slate-800">{stats.status}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-lg shadow-slate-200/30 border border-slate-100">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-4">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Profile Score</h3>
            <p className="text-3xl font-bold text-slate-800 flex items-baseline gap-1">
              {stats.score} <span className="text-sm text-slate-400 font-medium">/ 1000</span>
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-lg shadow-slate-200/30 border border-slate-100">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Last Updated</h3>
            <p className="text-lg font-bold text-slate-800">
              {stats.lastUpdated ? new Date(stats.lastUpdated).toLocaleDateString() : "Never"}
            </p>
            {stats.lastUpdated && (
              <p className="text-sm text-slate-500 mt-1">
                {new Date(stats.lastUpdated).toLocaleTimeString()}
              </p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default StudentDashboard;
