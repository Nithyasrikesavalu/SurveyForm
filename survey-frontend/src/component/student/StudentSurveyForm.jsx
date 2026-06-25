import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { CheckCircle2, ChevronRight, ChevronLeft, Save, Star } from "lucide-react";

const API = "http://localhost:3000";

const SECTION_ORDER = [
  "Personal Information",
  "Academic Information",
  "Placement Information",
  "Skills Information",
  "Feedback Section",
];

// Always returns a plain JS object from any input
const toPlain = (obj) => {
  if (!obj) return {};
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return {};
  }
};

const StudentSurveyForm = () => {
  const [fields, setFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [responseId, setResponseId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const getHeaders = () => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const headers = getHeaders();

        // Load template fields first
        const tplRes = await axios.get(`${API}/api/survey/template`, { headers });
        setFields(tplRes.data.fields || []);

        // Check for existing submission
        const meRes = await axios.get(`${API}/api/survey/me`, { headers });
        if (meRes.data.response) {
          setIsEditing(true);
          setResponseId(meRes.data.response._id);
          setLastUpdated(meRes.data.response.submittedAt);
          const plainAnswers = toPlain(meRes.data.response.answers);
          setFormData(plainAnswers);
          return;
        }

        // Load draft if no submission
        const draftRes = await axios.get(`${API}/api/survey/draft`, { headers });
        if (draftRes.data.draft && draftRes.data.draft.answers) {
          const plainAnswers = toPlain(draftRes.data.draft.answers);
          setFormData(plainAnswers);
        }
      } catch (err) {
        console.error("fetchData error:", err);
        toast.error("Failed to load survey data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Update a single field value
  const updateField = useCallback((name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === "checkbox" ? checked : value;
    updateField(name, fieldValue);
  };

  const handleRatingClick = (fieldName, star) => {
    updateField(fieldName, star);
  };

  const saveDraft = async () => {
    try {
      await axios.post(`${API}/api/survey/draft`, formData, { headers: getHeaders() });
      toast.success("Draft saved!", { duration: 2000 });
    } catch (err) {
      console.error("Draft save error:", err);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (isEditing) {
        const res = await axios.put(`${API}/api/survey/response/${responseId}`, formData, { headers: getHeaders() });
        if (res.status === 200) {
          toast.success("Survey updated successfully! 🎉");
          setLastUpdated(new Date().toISOString());
        }
      } else {
        const res = await axios.post(`${API}/api/survey/submit`, formData, { headers: getHeaders() });
        if (res.status === 201) {
          toast.success("Survey submitted successfully! 🎉");
          setIsEditing(true);
          // Optional: Fetch the response to get the ID, or reload page. Easiest is reload:
          window.location.reload();
        }
      }
    } catch (err) {
      console.error("Submit error:", err);
      toast.error(err.response?.data?.message || "Failed to submit survey");
    } finally {
      setSubmitting(false);
    }
  };

  // Group fields by section
  const groupedFields = fields.reduce((acc, field) => {
    const sec = field.section || "Other";
    if (!acc[sec]) acc[sec] = [];
    acc[sec].push(field);
    return acc;
  }, {});

  // Sort sections by predefined order
  const sections = Object.keys(groupedFields).sort((a, b) => {
    const idxA = SECTION_ORDER.indexOf(a);
    const idxB = SECTION_ORDER.indexOf(b);
    return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
  });

  // Add review step at end
  const allSteps = [...sections, "Review & Submit"];

  const isFieldVisible = (field) => {
    if (!field.conditionalOn) return true;
    return formData[field.conditionalOn] === field.conditionalValue;
  };

  const nextStep = () => {
    saveDraft();
    setActiveStep(prev => Math.min(prev + 1, allSteps.length - 1));
  };

  const prevStep = () => {
    setActiveStep(prev => Math.max(prev - 1, 0));
  };

  const renderField = (field) => {
    const val = formData[field.name] ?? "";
    const baseClass = `w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all`;

    switch (field.type) {
      case "textarea":
        return (
          <textarea
            key={field.name}
            name={field.name}
            value={val}
            onChange={handleInputChange}
            rows={4}
            className={baseClass}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        );

      case "select":
        return (
          <select
            key={field.name}
            name={field.name}
            value={val}
            onChange={handleInputChange}
            className={baseClass}
          >
            <option value="">Select an option</option>
            {(field.options || []).map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        );

      case "radio":
        return (
          <div key={field.name} className="flex flex-wrap gap-4 py-2">
            {(field.options || []).map(opt => (
              <label key={opt} className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="radio"
                  name={field.name}
                  value={opt}
                  checked={val === opt}
                  onChange={handleInputChange}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm font-medium text-slate-700">{opt}</span>
              </label>
            ))}
          </div>
        );

      case "rating":
        return (
          <div key={field.name} className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                onClick={() => handleRatingClick(field.name, star)}
                className="p-1 transition-transform hover:scale-110 cursor-pointer"
              >
                <Star
                  className={`w-8 h-8 ${Number(val) >= star ? "text-yellow-400 fill-yellow-400" : "text-slate-200 fill-slate-200"}`}
                />
              </button>
            ))}
            {val ? <span className="ml-2 text-sm text-slate-500">{val}/5</span> : null}
          </div>
        );

      default:
        return (
          <input
            key={field.name}
            type={["url", "email", "tel", "date"].includes(field.type) ? field.type : "text"}
            name={field.name}
            value={val}
            onChange={handleInputChange}
            className={baseClass}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (fields.length === 0) {
    return (
      <div className="text-center max-w-xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-800">No Survey Available</h2>
        <p className="text-slate-500 mt-2">The administrator has not configured the survey form yet.</p>
      </div>
    );
  }

  const currentStep = allSteps[activeStep];
  const isReviewStep = currentStep === "Review & Submit";
  const currentFields = isReviewStep ? [] : (groupedFields[currentStep] || []).filter(isFieldVisible);

  return (
    <div className="pb-12 max-w-4xl mx-auto px-4 sm:px-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 sm:p-10 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
              {isEditing ? "Edit Survey Form" : "Create Survey Form"}
            </h1>
            <p className="text-blue-100 text-sm max-w-xl leading-relaxed">
              {isEditing
                ? `Last Updated: ${new Date(lastUpdated).toLocaleString()} | Status: Submitted`
                : "Complete all sections to submit your profile. Progress is auto-saved."}
            </p>
          </div>
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white opacity-5" />
        </div>

        {/* Step Indicators */}
        <div className="bg-slate-50 border-b border-slate-100 px-4 sm:px-8 py-5">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-0 w-full h-[2px] bg-slate-200" />
            {allSteps.map((step, idx) => {
              const isCompleted = idx < activeStep || isEditing;
              const isCurrent = idx === activeStep;
              return (
                <div key={step} className="flex flex-col items-center flex-1 relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    isCurrent ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110" :
                    isCompleted ? "bg-green-500 text-white" :
                    "bg-white text-slate-400 border-2 border-slate-200"
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`text-[10px] mt-2 font-semibold uppercase tracking-wider text-center hidden sm:block ${
                    isCurrent ? "text-blue-700" :
                    isCompleted ? "text-green-600" :
                    "text-slate-400"
                  }`}>
                    {step.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800">{currentStep}</h2>
            <span className="text-sm font-semibold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
              Step {activeStep + 1} of {allSteps.length}
            </span>
          </div>

          {isReviewStep ? (
            /* Review Page */
            <div className="space-y-6">
              {sections.map(sec => (
                <div key={sec} className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <h3 className="text-base font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> {sec}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(groupedFields[sec] || []).filter(isFieldVisible).map(field => (
                      <div key={field._id}>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{field.label}</p>
                        <p className="text-sm font-medium text-slate-800 mt-1">
                          {formData[field.name]
                            ? (field.type === "rating" ? `${formData[field.name]} / 5 ⭐` : String(formData[field.name]))
                            : <span className="text-slate-300 italic">Not provided</span>}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Field Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {currentFields.map(field => (
                <div key={field._id} className={field.type === "textarea" ? "md:col-span-2" : ""}>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {renderField(field)}
                </div>
              ))}
              {currentFields.length === 0 && (
                <div className="md:col-span-2 text-center py-8 text-slate-400">
                  No fields to display for this section.
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-12 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={prevStep}
              disabled={activeStep === 0}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all ${
                activeStep === 0 ? "opacity-0 pointer-events-none" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <ChevronLeft className="w-5 h-5" /> Previous
            </button>

            {!isEditing && (
              <button
                type="button"
                onClick={saveDraft}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" /> Save Draft
              </button>
            )}

            {isReviewStep ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200 transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {submitting ? "Processing..." : isEditing ? "Update Survey" : "Submit Survey"}
                <CheckCircle2 className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all hover:scale-105 active:scale-95"
              >
                {activeStep === allSteps.length - 2 ? "Review Details" : "Next Step"}
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentSurveyForm;
