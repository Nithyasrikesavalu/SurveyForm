import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./component/common/Layout";
import StudentSurveyForm from "./component/student/StudentSurveyForm";
import StudentDashboard from "./component/student/StudentDashboard";
import Dashboard from "./component/admin/Dashboard";
import Login from "./component/login/Login";
import Register from "./component/login/Register";
import AdminLogin from "./component/login/AdminLogin";
import ForgotPassword from "./component/login/ForgotPassword";
import ResetPassword from "./component/login/ResetPassword";
import UserManagement from "./component/admin/UserManagement";
import Settings from "./component/common/Settings";
import SurveyBuilder from "./component/admin/SurveyBuilder";
import Reports from "./component/admin/Reports";
import ScrollToTop from "./component/common/ScrollToTop";

// Protected Route Component
const ProtectedRoute = ({ children, roles = [] }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token) return <Navigate to="/login" />;
  if (roles.length && user && !roles.includes(user.role)) return <Navigate to="/" />;
  
  return children;
};

function App() {
  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'bg-white text-slate-800 shadow-xl rounded-xl border border-slate-100',
          duration: 4000,
          style: {
            padding: '16px',
            color: '#1e293b',
          },
          success: {
            iconTheme: {
              primary: '#22c55e',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <ScrollToTop />
      <Routes>
        {/* Auth Routes without Layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        
        {/* Routes with Layout */}
        <Route element={<Layout />}>
          <Route 
            path="/" 
            element={
              <ProtectedRoute roles={["student", "admin"]}>
                <StudentSurveyForm />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/student-dashboard" 
            element={
              <ProtectedRoute roles={["student", "admin"]}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute roles={["admin"]}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/users" 
            element={
              <ProtectedRoute roles={["admin"]}>
                <UserManagement />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/surveys" 
            element={
              <ProtectedRoute roles={["admin"]}>
                <SurveyBuilder />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/reports" 
            element={
              <ProtectedRoute roles={["admin"]}>
                <Reports />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute roles={["admin", "student"]}>
                <Settings />
              </ProtectedRoute>
            } 
          />
          
          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
