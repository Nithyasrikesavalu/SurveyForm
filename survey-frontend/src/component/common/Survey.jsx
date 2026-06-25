import React, { useState, useEffect } from "react";
import axios from "axios";
import { CheckCircle2, ChevronRight, AlertCircle, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

const Survey = () => {
  const [fields, setFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchTemplate();
  }, []);

  const fetchTemplate = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:3000/api/survey/template", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFields(res.data.fields || []);
      
      // Initialize formData
      const initialData = {};
      res.data.fields.forEach(f => {
        initialData[f.name] = "";
      });
      setFormData(initialData);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load survey form");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const validate = () => {
    const newErrors = {};
    fields.forEach(field => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill all required fields");
      return;
    }
    
    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:3000/api/survey/submit", 
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubmitted(true);
      toast.success("Profile submitted successfully!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit profile.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center p-10 text-slate-500 flex flex-col items-center"><RefreshCw className="w-8 h-8 animate-spin mb-4 text-blue-500" /> Loading survey template...</div>;

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto py-12 animate-in fade-in duration-500">
        <div className="bg-white p-12 rounded-3xl shadow-sm border border-slate-100 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Submission Successful!</h2>
          <p className="text-slate-500 text-lg mb-8">
            Your profile has been saved. We will keep you updated.
          </p>
          <button 
            onClick={() => {
              setSubmitted(false);
              const initialData = {};
              fields.forEach(f => { initialData[f.name] = ""; });
              setFormData(initialData);
            }} 
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-sm"
          >
            Submit Another Profile
          </button>
        </div>
      </div>
    );
  }

  // Group fields by category
  const categories = [...new Set(fields.map(f => f.category))];

  return (
    <div className="max-w-3xl mx-auto pt-20 animate-in fade-in duration-500">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Talent Profile Creation</h1>
        <p className="text-slate-500 mt-2">Complete your professional dossier.</p>
      </div>

      <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-10">
          
          {categories.map((category) => (
            <div key={category} className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="text-xl font-bold text-slate-800">{category}</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fields.filter(f => f.category === category).map((field) => (
                  <div key={field.name} className={`space-y-1.5 ${field.type === 'textarea' ? 'md:col-span-2' : ''}`}>
                    <label className="text-sm font-semibold text-slate-700">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    
                    {field.type === 'textarea' ? (
                      <textarea
                        name={field.name}
                        value={formData[field.name] || ""}
                        onChange={handleChange}
                        className={`w-full bg-slate-50 border ${errors[field.name] ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-blue-500'} rounded-xl px-4 py-3 h-28 resize-none focus:outline-none focus:ring-2 focus:bg-white transition-all`}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        name={field.name}
                        value={formData[field.name] || ""}
                        onChange={handleChange}
                        className={`w-full bg-slate-50 border ${errors[field.name] ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-blue-500'} rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:bg-white transition-all appearance-none`}
                      >
                        <option value="">Select...</option>
                        {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        name={field.name}
                        value={formData[field.name] || ""}
                        onChange={handleChange}
                        className={`w-full bg-slate-50 border ${errors[field.name] ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-blue-500'} rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:bg-white transition-all`}
                      />
                    )}
                    {errors[field.name] && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors[field.name]}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-8 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-sm shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Submit Profile <ChevronRight className="w-4 h-4" /></>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Survey;
