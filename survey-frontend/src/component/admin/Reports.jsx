import React, { useState, useEffect } from "react";
import axios from "axios";
import { Download, Search, Filter, Printer, Eye, Trash2, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { io } from "socket.io-client";

// Fixed required columns
const formatLabel = (key) =>
  key.replace(/_/g, " ").replace(/([A-Z])/g, " $1").trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search and Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPlacement, setFilterPlacement] = useState("");
  const [filterYear, setFilterYear] = useState("");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  
  // Modal State
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchReports();

    const socket = io("http://localhost:3000");
    socket.on("new_response", () => {
      fetchReports();
    });

    return () => socket.disconnect();
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:3000/api/admin/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record? This action cannot be undone.")) return;
    
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:3000/api/admin/reports/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Record deleted successfully");
      fetchReports();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete record");
    }
  };

  // Extract unique Passed Out Years for the filter dropdown
  const uniqueYears = [...new Set(reports.map(r => r.passed_out_year).filter(Boolean))].sort();

  // Apply Search and Filters
  const filteredReports = reports.filter((r) => {
    const nameMatch = (r.userName || "").toLowerCase().includes(searchTerm.toLowerCase());
    const emailMatch = (r.userEmail || "").toLowerCase().includes(searchTerm.toLowerCase());
    const collegeMatch = (r.college || "").toLowerCase().includes(searchTerm.toLowerCase());
    const searchMatch = nameMatch || emailMatch || collegeMatch;

    const placementMatch = filterPlacement ? r.placement_status === filterPlacement : true;
    const yearMatch = filterYear ? r.passed_out_year === filterYear : true;

    return searchMatch && placementMatch && yearMatch;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredReports.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredReports.slice(indexOfFirstRecord, indexOfLastRecord);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) setCurrentPage(newPage);
  };

  const exportPDF = (singleReport = null) => {
    const doc = new jsPDF("landscape");
    doc.setFontSize(16);
    doc.text(singleReport ? "Student Survey Report" : "Survey Reports Directory", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);

    if (singleReport) {
      // Single record export
      const body = Object.entries(singleReport)
        .filter(([k]) => !["_id", "__v", "user"].includes(k))
        .map(([k, v]) => [formatLabel(k), String(v || "-")]);
      
      doc.autoTable({ body, startY: 28, theme: 'grid' });
      doc.save(`${singleReport.userName}_Report.pdf`);
    } else {
      // All filtered records export
      const columns = ["Student Name", "Email", "College Name", "Degree", "Passed Out Year", "Placement Status", "Submitted On"];
      const rows = filteredReports.map((r) => [
        r.userName || "-",
        r.userEmail || "-",
        r.college || "-",
        r.degree || "-",
        r.passed_out_year || "-",
        r.placement_status || "-",
        new Date(r.submittedAt).toLocaleDateString(),
      ]);

      doc.autoTable({ head: [columns], body: rows, startY: 28, styles: { fontSize: 8 } });
      doc.save("survey_reports.pdf");
    }
  };

  const exportExcel = () => {
    const excelData = filteredReports.map((r) => ({
      "Student Name": r.userName || "-",
      "Email": r.userEmail || "-",
      "College Name": r.college || "-",
      "Degree": r.degree || "-",
      "Passed Out Year": r.passed_out_year || "-",
      "Placement Status": r.placement_status || "-",
      "Submission Date": new Date(r.submittedAt).toLocaleDateString(),
    }));
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Reports");
    XLSX.writeFile(wb, "survey_reports.xlsx");
  };

  const printReport = () => window.print();

  if (loading)
    return (
      <div className="flex items-center justify-center h-[60vh] text-slate-500 flex-col gap-4">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
        <p className="font-medium animate-pulse">Loading reports directory...</p>
      </div>
    );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Survey Reports</h1>
          <p className="text-slate-500 text-sm mt-1">
            {reports.length} total responses · Manage student survey data.
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button
            onClick={() => exportPDF()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" /> PDF
          </button>
          <button
            onClick={exportExcel}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" /> Excel
          </button>
          <button
            onClick={printReport}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border-none">
        
        {/* Toolbar: Search & Filters */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col lg:flex-row gap-4 justify-between print:hidden">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by Name, Email, or College..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-2 border border-slate-200 rounded-lg shadow-sm">
              <Filter className="w-4 h-4 text-slate-400" />
              <select 
                value={filterPlacement} 
                onChange={(e) => { setFilterPlacement(e.target.value); setCurrentPage(1); }}
                className="text-sm bg-transparent border-none outline-none text-slate-700 cursor-pointer"
              >
                <option value="">All Placement Status</option>
                <option value="Yes">Placed</option>
                <option value="No">Not Placed</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2 bg-white px-3 py-2 border border-slate-200 rounded-lg shadow-sm">
              <select 
                value={filterYear} 
                onChange={(e) => { setFilterYear(e.target.value); setCurrentPage(1); }}
                className="text-sm bg-transparent border-none outline-none text-slate-700 cursor-pointer"
              >
                <option value="">All Passed Out Years</option>
                {uniqueYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {currentRecords.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center justify-center text-slate-500">
              <FileText className="w-12 h-12 text-slate-300 mb-4" />
              <p className="text-lg font-medium text-slate-700">No records found</p>
              <p className="text-sm mt-1">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-200 shadow-sm">
                <tr className="text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">College Name</th>
                  <th className="px-6 py-4">Degree</th>
                  <th className="px-6 py-4">Passed Out Year</th>
                  <th className="px-6 py-4 text-center">Placement Status</th>
                  <th className="px-6 py-4">Submitted On</th>
                  <th className="px-6 py-4 text-center print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentRecords.map((report) => (
                  <tr key={report._id} className="hover:bg-blue-50/40 transition-colors group text-sm">
                    {/* Name */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 text-xs font-bold flex items-center justify-center flex-shrink-0 border border-blue-200">
                          {(report.userName || "?").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-900">{report.userName || "-"}</span>
                      </div>
                    </td>
                    {/* Email */}
                    <td className="px-6 py-4 text-slate-600">{report.userEmail || "-"}</td>
                    {/* College */}
                    <td className="px-6 py-4 text-slate-700 font-medium max-w-[200px] truncate" title={report.college}>
                      {report.college || "-"}
                    </td>
                    {/* Degree */}
                    <td className="px-6 py-4 text-slate-600">{report.degree || "-"}</td>
                    {/* Passed Out Year */}
                    <td className="px-6 py-4 text-slate-600 font-medium">{report.passed_out_year || "-"}</td>
                    {/* Placement Status */}
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                        report.placement_status === "Yes" 
                          ? "bg-green-50 text-green-700 border-green-200" 
                          : report.placement_status === "No" 
                            ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                      }`}>
                        {report.placement_status === "Yes" ? "Placed" : report.placement_status === "No" ? "Not Placed" : "-"}
                      </span>
                    </td>
                    {/* Date */}
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(report.submittedAt).toLocaleDateString("en-IN", {
                        day: "2-digit", month: "short", year: "numeric",
                      })}
                    </td>
                    {/* Actions */}
                    <td className="px-6 py-4 text-center print:hidden">
                      <div className="flex items-center justify-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setSelectedReport(report)}
                          className="p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-600 hover:text-white transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => exportPDF(report)}
                          className="p-1.5 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-600 hover:text-white transition-colors"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteReport(report._id)}
                          className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-600 hover:text-white transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {filteredReports.length > 0 && (
          <div className="p-4 border-t border-slate-100 bg-white flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{indexOfFirstRecord + 1}</span> to <span className="font-medium text-slate-900">{Math.min(indexOfLastRecord, filteredReports.length)}</span> of <span className="font-medium text-slate-900">{filteredReports.length}</span> records
            </p>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex gap-1">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const page = idx + 1;
                  // Simple pagination display logic to avoid too many buttons
                  if (
                    page === 1 || 
                    page === totalPages || 
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                          currentPage === page 
                            ? "bg-blue-600 text-white shadow-sm" 
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  } else if (
                    page === currentPage - 2 || 
                    page === currentPage + 2
                  ) {
                    return <span key={page} className="px-1 text-slate-400">...</span>;
                  }
                  return null;
                })}
              </div>

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal for viewing full details */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/80">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">{selectedReport.userName}'s Full Profile</h3>
                <p className="text-sm text-slate-500 font-medium flex items-center gap-2">
                  <span>{selectedReport.userEmail}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                  <span>Submitted on {new Date(selectedReport.submittedAt).toLocaleDateString()}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => exportPDF(selectedReport)}
                  className="px-3 py-1.5 flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" /> PDF
                </button>
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors shadow-sm"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-slate-50/30">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.keys(selectedReport).map((key) => {
                  if (["_id", "__v", "user", "userName", "userEmail", "submittedAt"].includes(key)) return null;
                  
                  return (
                    <div key={key} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                        {formatLabel(key)}
                      </p>
                      <p className="text-sm text-slate-900 font-medium">
                        {selectedReport[key] || "—"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
