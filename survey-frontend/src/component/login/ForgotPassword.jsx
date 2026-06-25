import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Mail, ArrowLeft, ShieldCheck } from "lucide-react";
import Swal from "sweetalert2";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const [timerActive, setTimerActive] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || "/login";
  const inputRefs = useRef([]);

  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendOTP = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post("http://localhost:3000/api/auth/forgot-password-otp", { email });
      
      const receivedOtp = response.data.otp; // Get the OTP from the backend response

      Swal.fire({
        title: 'OTP Generated!',
        html: `Your OTP is: <br><strong style="font-size: 24px; letter-spacing: 5px; color: #2563eb; margin-top: 10px; display: inline-block;">${receivedOtp}</strong><br><br><span style="font-size: 14px; color: #64748b;">(Testing Mode: Shown in alert instead of email)</span>`,
        icon: 'info',
        confirmButtonText: 'Enter OTP',
        confirmButtonColor: '#2563eb',
        customClass: {
          popup: 'rounded-2xl',
        }
      });
      
      setStep(2);
      setTimeLeft(300);
      setTimerActive(true);
      setOtp(["", "", "", "", "", ""]); // Reset OTP fields
    } catch (err) {
      Swal.fire({
        title: 'Error!',
        text: err.response?.data?.message || 'Failed to generate OTP.',
        icon: 'error',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Backspace support
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    
    if (otpValue.length !== 6) {
      Swal.fire({
        title: 'Incomplete OTP',
        text: 'Please enter all 6 digits of the OTP.',
        icon: 'warning',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:3000/api/auth/verify-otp", { email, otp: otpValue });
      
      Swal.fire({
        title: 'Verified!',
        text: 'OTP Verified Successfully',
        icon: 'success',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      }).then(() => {
        // Navigate to reset password and pass the token in state
        navigate(`/reset-password/${res.data.resetToken}`, { state: { returnTo } });
      });
      
    } catch (err) {
      Swal.fire({
        title: 'Verification Failed',
        text: err.response?.data?.message || 'Invalid or expired OTP.',
        icon: 'error',
        confirmButtonColor: '#2563eb',
        customClass: { popup: 'rounded-2xl' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>

      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-100 p-8 relative z-10">
        <Link to={returnTo} className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-blue-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
        </Link>
        
        {step === 1 ? (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Forgot Password?</h1>
              <p className="text-slate-500 mt-2 text-sm">
                Enter your registered email address to receive an OTP alert.
              </p>
            </div>

            <form onSubmit={handleSendOTP} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading || !email} 
                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  "Generate OTP"
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="animate-in slide-in-from-right-4 duration-500">
            <div className="mb-8 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Verify OTP</h1>
              <p className="text-slate-500 mt-2 text-sm">
                Enter the 6-digit code shown in the alert for <br/><span className="font-semibold text-slate-700">{email}</span>
              </p>
            </div>

            <form onSubmit={handleVerifyOTP} className="space-y-8">
              <div className="flex justify-center gap-2 sm:gap-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength="1"
                    ref={(el) => (inputRefs.current[index] = el)}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold border border-slate-200 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                ))}
              </div>
              
              <div className="text-center">
                <p className={`text-sm font-medium ${timeLeft < 60 ? 'text-red-500' : 'text-slate-500'}`}>
                  {formatTime(timeLeft)}
                </p>
                {timeLeft === 0 && (
                  <button 
                    type="button"
                    onClick={handleSendOTP}
                    disabled={loading}
                    className="mt-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <button 
                type="submit" 
                disabled={loading || timeLeft === 0 || otp.join("").length !== 6} 
                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  "Verify OTP"
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
