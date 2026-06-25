import React, { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Edit2, Trash2, GripVertical, X, Save, ChevronRight, Users, BookOpen, Briefcase, Cpu, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";

const SECTIONS = [
  "Personal Information",
  "Academic Information",
  "Placement Information",
  "Skills Information",
  "Feedback Section",
];

const SECTION_ICONS = {
  "Personal Information": Users,
  "Academic Information": BookOpen,
  "Placement Information": Briefcase,
  "Skills Information": Cpu,
  "Feedback Section": MessageSquare,
};

const SECTION_COLORS = {
  "Personal Information":  { tab: "bg-blue-600 text-white",    badge: "bg-blue-100 text-blue-700",    icon: "text-blue-500" },
  "Academic Information":  { tab: "bg-indigo-600 text-white",  badge: "bg-indigo-100 text-indigo-700",  icon: "text-indigo-500" },
  "Placement Information": { tab: "bg-emerald-600 text-white", badge: "bg-emerald-100 text-emerald-700", icon: "text-emerald-500" },
  "Skills Information":    { tab: "bg-orange-600 text-white",  badge: "bg-orange-100 text-orange-700",  icon: "text-orange-500" },
  "Feedback Section":      { tab: "bg-purple-600 text-white",  badge: "bg-purple-100 text-purple-700",  icon: "text-purple-500" },
};

const SurveyBuilder = () => {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(null);
  const [activeSection, setActiveSection] = useState("Personal Information");

  const [formData, setFormData] = useState({
    name: "",
    label: "",
    type: "text",
    section: "Personal Information",
    required: false,
    options: "",
    conditionalOn: "",
    conditionalValue: "",
  });

  const fetchTemplate = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:3000/api/survey/template", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFields(res.data.fields || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch template fields");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplate();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const resetForm = () => {
    setFormData({
      name: "", label: "", type: "text", section: activeSection,
      required: false, options: "", conditionalOn: "", conditionalValue: "",
    });
    setIsEditing(null);
  };

  const handleEdit = (field) => {
    setIsEditing(field._id);
    setActiveSection(field.section);
    setFormData({
      name: field.name,
      label: field.label,
      type: field.type,
      section: field.section,
      required: field.required,
      options: field.options ? field.options.join(", ") : "",
      conditionalOn: field.conditionalOn || "",
      conditionalValue: field.conditionalValue || "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this field?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:3000/api/survey/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Field deleted");
      fetchTemplate();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete field");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.label) {
      toast.error("Name and Label are required");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const payload = {
        ...formData,
        options:
          formData.type === "select" || formData.type === "radio"
            ? formData.options.split(",").map((s) => s.trim())
            : [],
        order: isEditing
          ? fields.find((f) => f._id === isEditing)?.order
          : fields.length + 1,
      };
      if (isEditing) {
        await axios.put(
          `http://localhost:3000/api/survey/update/${isEditing}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Field updated");
      } else {
        await axios.post("http://localhost:3000/api/survey/create", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Field created");
      }
      resetForm();
      fetchTemplate();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save field");
    }
  };

  // Group fields by section
  const grouped = fields.reduce((acc, f) => {
    const sec = f.section || "Other";
    if (!acc[sec]) acc[sec] = [];
    acc[sec].push(f);
    return acc;
  }, {});

  const allSections = [
    ...SECTIONS.filter((s) => grouped[s]),
    ...Object.keys(grouped).filter((s) => !SECTIONS.includes(s)),
  ];

  const activeFields = grouped[activeSection] || [];
  const colors = SECTION_COLORS[activeSection] || { tab: "bg-slate-600 text-white", badge: "bg-slate-100 text-slate-700", icon: "text-slate-500" };

  if (loading)
    return (
      <div className="flex items-center justify-center h-60 text-slate-500">
        <div className="w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mr-3" />
        Loading fields...
      </div>
    );

  return (
    <div className="animate-in fade-in duration-500 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Survey Form Builder</h1>
          <p className="text-slate-500 text-sm mt-1">
            {fields.length} fields across {allSections.length} steps · Design the dynamic student survey.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left Panel: Add / Edit Field ─────────────────── */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit sticky top-6">
          <h2 className="text-lg font-bold text-slate-800 mb-5">
            {isEditing ? "✏️ Edit Field" : "➕ Add New Field"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Field Key (Internal Name)
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. current_location"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Display Label
              </label>
              <input
                type="text"
                name="label"
                value={formData.label}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. Current Location"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Input Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="text">Short Text</option>
                <option value="email">Email</option>
                <option value="tel">Phone</option>
                <option value="select">Dropdown Select</option>
                <option value="textarea">Long Text</option>
                <option value="date">Date</option>
                <option value="radio">Radio Buttons</option>
                <option value="rating">Star Rating</option>
                <option value="url">URL Link</option>
              </select>
            </div>

            {(formData.type === "select" || formData.type === "radio") && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Options (comma separated)
                </label>
                <input
                  type="text"
                  name="options"
                  value={formData.options}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Yes, No, Maybe"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Section / Step
              </label>
              <select
                name="section"
                value={formData.section}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                name="required"
                id="required"
                checked={formData.required}
                onChange={handleInputChange}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <label htmlFor="required" className="text-sm font-semibold text-slate-700">
                Required field?
              </label>
            </div>

            <div className="pt-1 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Conditional Show On (Field Key)
              </label>
              <input
                type="text"
                name="conditionalOn"
                value={formData.conditionalOn}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. placement_status"
              />
            </div>

            {formData.conditionalOn && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Show When Value Is
                </label>
                <input
                  type="text"
                  name="conditionalValue"
                  value={formData.conditionalValue}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Yes"
                />
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white rounded-lg py-2.5 font-semibold hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" /> {isEditing ? "Update Field" : "Save Field"}
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-slate-100 text-slate-700 rounded-lg py-2.5 font-semibold hover:bg-slate-200 flex items-center justify-center gap-2 transition-colors"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* ── Right Panel: Step-by-Step Fields View ─────────── */}
        <div className="lg:col-span-2 space-y-4">
          {fields.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center text-slate-500 border border-slate-100">
              No fields yet. Add your first field on the left.
            </div>
          ) : (
            <>
              {/* Step Tabs */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="flex overflow-x-auto border-b border-slate-100">
                  {allSections.map((sec, idx) => {
                    const Icon = SECTION_ICONS[sec] || ChevronRight;
                    const cnt = (grouped[sec] || []).length;
                    const isActive = activeSection === sec;
                    const c = SECTION_COLORS[sec] || { tab: "bg-slate-600 text-white", badge: "bg-slate-100 text-slate-700" };
                    return (
                      <button
                        key={sec}
                        onClick={() => {
                          setActiveSection(sec);
                          if (!isEditing) setFormData(prev => ({ ...prev, section: sec }));
                        }}
                        className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
                          isActive
                            ? "border-blue-600 text-blue-700 bg-blue-50"
                            : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isActive ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500"
                        }`}>
                          {idx + 1}
                        </span>
                        <Icon className={`w-4 h-4 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                        <span>{sec.split(" ")[0]}</span>
                        <span className={`ml-1 text-xs px-2 py-0.5 rounded-full font-bold ${
                          isActive ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                        }`}>
                          {cnt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Section Header */}
                <div className={`px-6 py-4 flex items-center justify-between border-b border-slate-100 bg-slate-50/50`}>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{activeSection}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{activeFields.length} field{activeFields.length !== 1 ? "s" : ""} in this step</p>
                  </div>
                  <button
                    onClick={() => {
                      resetForm();
                      setFormData(prev => ({ ...prev, section: activeSection }));
                    }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add to this step
                  </button>
                </div>

                {/* Field List */}
                <div className="divide-y divide-slate-50">
                  {activeFields.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-sm">
                      No fields in this section yet.
                    </div>
                  ) : (
                    activeFields.map((field, idx) => {
                      const c = SECTION_COLORS[activeSection] || { badge: "bg-slate-100 text-slate-600", icon: "text-slate-400" };
                      return (
                        <div
                          key={field._id}
                          className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/70 transition-colors group"
                        >
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            {/* Step number bubble */}
                            <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 text-xs font-bold flex items-center justify-center flex-shrink-0">
                              {idx + 1}
                            </div>
                            <GripVertical className="w-4 h-4 text-slate-200 flex-shrink-0" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-slate-800 text-sm truncate">
                                  {field.label}
                                </span>
                                {field.required && (
                                  <span className="text-red-500 text-xs font-bold">*</span>
                                )}
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${c.badge}`}>
                                  {field.type}
                                </span>
                                {field.conditionalOn && (
                                  <span className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-semibold">
                                    if {field.conditionalOn} = {field.conditionalValue}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mt-0.5">
                                Key:{" "}
                                <code className="bg-slate-100 px-1 rounded text-slate-500">
                                  {field.name}
                                </code>
                                {field.options?.length > 0 && (
                                  <span className="ml-2">Options: {field.options.join(", ")}</span>
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-4">
                            <button
                              onClick={() => handleEdit(field)}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit field"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(field._id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete field"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Summary bar */}
              <div className="grid grid-cols-5 gap-3">
                {allSections.map((sec, idx) => {
                  const cnt = (grouped[sec] || []).length;
                  const c = SECTION_COLORS[sec] || { badge: "bg-slate-100 text-slate-600" };
                  const Icon = SECTION_ICONS[sec] || ChevronRight;
                  return (
                    <button
                      key={sec}
                      onClick={() => setActiveSection(sec)}
                      className={`bg-white rounded-xl p-4 border text-left hover:shadow-md transition-all ${
                        activeSection === sec ? "border-blue-300 shadow-sm" : "border-slate-100"
                      }`}
                    >
                      <Icon className={`w-5 h-5 mb-2 ${SECTION_COLORS[sec]?.icon || "text-slate-400"}`} />
                      <p className="text-xs font-semibold text-slate-500 leading-tight">{sec.split(" ")[0]}</p>
                      <p className="text-xl font-bold text-slate-800 mt-1">{cnt}</p>
                      <p className="text-[10px] text-slate-400">field{cnt !== 1 ? "s" : ""}</p>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SurveyBuilder;
