import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { Lock, Eye, EyeOff, ShieldCheck, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import axios from "axios";
import Swal from "sweetalert2";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || "/login";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Validation States
  const [validations, setValidations] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });

  useEffect(() => {
    setValidations({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    });
  }, [password]);

  const allValid = Object.values(validations).every(Boolean);

  const getStrengthScore = () => {
    let score = 0;
    if (validations.length) score++;
    if (validations.uppercase) score++;
    if (validations.lowercase) score++;
    if (validations.number) score++;
    if (validations.special) score++;
    return score;
  };

  const strength = getStrengthScore();

  const getStrengthColor = () => {
    if (strength <= 2) return "bg-red-400";
    if (strength <= 4) return "bg-orange-400";
    return "bg-green-500";
  };

  const getStrengthText = () => {
    if (strength === 0) return "None";
    if (strength <= 2) return "Weak";
    if (strength <= 4) return "Fair";
    return "Strong";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      Swal.fire({
        title: 'Error',
        text: 'Passwords do not match.',
        icon: 'error',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      });
      return;
    }
    
    if (!allValid) {
      Swal.fire({
        title: 'Weak Password',
        text: 'Please meet all the password requirements.',
        icon: 'warning',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      });
      return;
    }

    setLoading(true);
    
    try {
      await axios.post("http://localhost:3000/api/auth/reset-password", { 
        resetToken: token, 
        newPassword: password 
      });
      
      Swal.fire({
        title: 'Success!',
        text: 'Password Updated Successfully. Please Login Again.',
        icon: 'success',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      }).then(() => {
        // Redirect back to the correct login page
        navigate(returnTo);
      });
      
    } catch (err) {
      Swal.fire({
        title: 'Update Failed',
        text: err.response?.data?.message || 'Failed to reset password. The session might be expired.',
        icon: 'error',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      });
    } finally {
      setLoading(false);
    }
  };

  const ValidationItem = ({ isValid, text }) => (
    <div className={`flex items-center gap-2 text-xs font-medium ${isValid ? 'text-green-600' : 'text-slate-500'}`}>
      {isValid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5 opacity-50" />}
      <span>{text}</span>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
      
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-100 p-8 relative z-10 animate-in zoom-in-95 duration-500">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Set New Password</h1>
          <p className="text-slate-500 mt-2 text-sm">
            Create a strong, secure password for your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">New Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-400" />
              </div>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                placeholder="••••••••"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            
            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div 
                      key={level} 
                      className={`h-1.5 w-full rounded-full transition-all duration-300 ${
                        strength >= level ? getStrengthColor() : "bg-slate-200"
                      }`}
                    ></div>
                  ))}
                </div>
                <p className={`text-xs font-bold text-right mb-2 ${getStrengthColor().replace('bg-', 'text-').replace('400', '500')}`}>
                  {getStrengthText()}
                </p>
                
                <div className="grid grid-cols-2 gap-2 mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <ValidationItem isValid={validations.length} text="Min 8 characters" />
                  <ValidationItem isValid={validations.uppercase} text="One uppercase" />
                  <ValidationItem isValid={validations.lowercase} text="One lowercase" />
                  <ValidationItem isValid={validations.number} text="One number" />
                  <ValidationItem isValid={validations.special} text="One special char" />
                </div>
              </div>
            )}
          </div>
          
          <div className="space-y-1.5 pt-2">
            <label className="text-sm font-semibold text-slate-700">Confirm Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-400" />
              </div>
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                required 
                className={`block w-full pl-10 pr-10 py-2.5 border rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                  confirmPassword && password !== confirmPassword ? "border-red-300 focus:ring-red-500" : "border-slate-200 focus:ring-blue-500"
                }`} 
                placeholder="••••••••"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="text-xs font-medium text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Passwords do not match
              </p>
            )}
          </div>

          <button 
            type="submit" 
            disabled={loading || !password || !confirmPassword || password !== confirmPassword || !allValid} 
            className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-6"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              "Update Password"
            )}
          </button>
        </form>
        
        <div className="mt-8 text-center">
          <Link to={returnTo} className="text-sm font-semibold text-slate-500 hover:text-blue-600 transition-colors inline-flex items-center">
            Back to Login <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
};

// Reusable alert circle icon if needed in scope
const AlertCircle = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default ResetPassword;
