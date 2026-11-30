import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { apiUrl } from "../../config/runtime";
import { saveToken } from "../../services/authService";
import {
  FaHeartbeat,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaUserPlus,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import motherCutout from "../../assets/images/mother-cutout.png";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: location.state?.email || "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState(location.state?.message || "");
  const [success, setSuccess] = useState(false);

  const [passwordErrors, setPasswordErrors] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === "password") {
      setPasswordErrors({
        length: value.length >= 8,
        uppercase: /[A-Z]/.test(value),
        lowercase: /[a-z]/.test(value),
        number: /[0-9]/.test(value),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(value),
      });
    }

    if (error) setError("");
    if (infoMessage) setInfoMessage("");
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  setIsLoading(true);
  setError("");
  if (infoMessage) setInfoMessage("");

  try {
    // OAuth2PasswordRequestForm expects form-urlencoded
    const body = new URLSearchParams();
    // Email is case-insensitive and users frequently paste trailing spaces.
    // Passwords must remain byte-for-byte unchanged.
    body.append("username", formData.email.trim().toLowerCase());
    body.append("password", formData.password);

    const response = await fetch(
      apiUrl("/auth/login"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body,
      }
    );

    const rawResponse = await response.text();
    let data = {};
    try {
      data = rawResponse ? JSON.parse(rawResponse) : {};
    } catch {
      data = { detail: "The server returned an unexpected response. Please try again shortly." };
    }

    if (!response.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : "Login failed"
      );
    }

    // Save JWT
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    saveToken(
  data.access_token,
  data.refresh_token
);

    // Save logged in user
    localStorage.setItem(
      "currentUser",
      JSON.stringify(data.user)
    );

    setSuccess(true);

    setTimeout(() => {
      if (data.user.role === "doctor") {
        navigate("/doctor-dashboard");
      } else if (data.user.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }
    }, 700);

  } catch (err) {
    console.error(err);
    setError(err.message || "Login failed");
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div
      className="relative min-h-screen overflow-y-auto bg-cover bg-center flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Glass Overlay */}
      <div className="absolute inset-0 bg-white/70 backdrop-blur-sm"></div>

      {/* Floating Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-20 animate-pulse"></div>
      <div
        className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-20 animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-pink-200 blur-[120px] opacity-10 animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT PANEL - Mother Cutout Character with Enhanced 3D Shapes */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-center justify-center relative select-none">
            {/* Top Brand Pill */}
            <div className="self-start mb-2">
              <Link
                to="/starting"
                className="group inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/80 backdrop-blur-xl border border-white/90 shadow-md hover:bg-white transition-all text-xs sm:text-sm font-bold text-slate-700 hover:text-pink-600"
              >
                <span className="text-sm font-bold group-hover:-translate-x-1 transition-transform">
                  ←
                </span>
                <span>Role Selection</span>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                <span className="text-rose-600 font-extrabold">Mother Portal</span>
              </Link>
            </div>

            {/* Glowing Ambient Halo Behind Cutout & Floating 3D Shapes */}
            <div className="relative w-full flex items-center justify-center py-6">
              {/* Grand Ambient Glow */}
              <div className="absolute w-[440px] h-[440px] rounded-full bg-gradient-to-tr from-pink-400/40 via-rose-300/35 to-sky-400/40 blur-3xl pointer-events-none animate-pulse"></div>

              {/* Floating 3D Pastel Glass Sphere 1 (Top Left) */}
              <div className="absolute -top-2 left-6 z-20 w-16 h-16 rounded-full bg-gradient-to-tr from-pink-400/50 via-white/80 to-purple-300/40 backdrop-blur-2xl border-2 border-white/90 shadow-2xl shadow-pink-300/50 flex items-center justify-center animate-float pointer-events-none">
                <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-xs">
                  <FaHeartbeat className="text-pink-500 text-sm animate-pulse" />
                </div>
              </div>

              {/* Floating 3D Glass Badge (Bottom Right) */}
              <div 
                className="absolute -bottom-2 right-4 z-20 bg-white/90 backdrop-blur-2xl border-2 border-white/90 rounded-2xl px-4 py-2.5 shadow-2xl shadow-sky-200/60 flex items-center gap-2.5 animate-float pointer-events-none"
                style={{ animationDelay: "1.5s" }}
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-400 flex items-center justify-center text-white shadow-sm">
                  <FaShieldAlt className="text-xs" />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-slate-800">AI Vital Telemetry</p>
                  <p className="text-[10px] font-bold text-sky-600">24/7 Fetal Care</p>
                </div>
              </div>

              {/* Floating 3D Glass Pill (Top Right) */}
              <div 
                className="absolute top-8 right-2 z-20 bg-white/85 backdrop-blur-2xl border-2 border-white/90 rounded-full px-3.5 py-1.5 shadow-lg shadow-pink-200/50 flex items-center gap-1.5 animate-float pointer-events-none"
                style={{ animationDelay: "2.2s" }}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[11px] font-extrabold text-slate-700">99.4% ML Accuracy</span>
              </div>
              
              {/* Main 3D Cutout Character */}
              <img
                src={motherCutout}
                alt="Expecting Mother"
                className="relative z-10 max-h-[540px] w-auto object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500 animate-float"
              />
            </div>

            {/* Caption Badge */}
            <div className="mt-2 text-center bg-white/70 backdrop-blur-2xl border border-white/90 rounded-2xl px-7 py-3.5 shadow-md">
              <h3 className="text-base sm:text-lg font-black text-slate-800">
                Safe Motherhood & Fetal Care
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                AI-guided maternal health tracking, real-time vitals & doctor support
              </p>
            </div>
          </div>

          {/* RIGHT PANEL - Login Card */}
          <div className="lg:col-span-6 flex justify-center items-center">
            <div className="relative w-full max-w-md">
              {/* Animated Glow */}
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-pink-300 via-rose-200 to-sky-300 blur-2xl opacity-60 animate-pulse"></div>

              {/* Glass Card */}
              <div className="relative bg-white/80 backdrop-blur-3xl rounded-[32px] border-2 border-white/90 shadow-2xl p-6 sm:p-8 hover:shadow-pink-300/30 transition-all duration-500">                
                {/* Logo */}
                <div className="flex justify-center mb-4">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-pink-300 blur-2xl opacity-60 animate-pulse"></div>
                    <div className="relative w-16 h-16  rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center shadow-2xl animate-float">
                      <FaHeartbeat className="text-white text-2xl animate-pulse" />
                    </div>
                  </div>
                </div>

                {/* Heading */}
                <h2 className="text-2xl font-extrabold text-center bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                  Welcome Back
                </h2>
                <p className="text-center text-gray-500 text-sm mt-2 mb-6">
                  Sign in to continue your maternal health journey
                </p>

                {/* Error/Success Messages */}
                {infoMessage && !error && !success && (
                  <div className="mb-4 p-3.5 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3 text-blue-600">
                    <FaCheckCircle className="text-lg flex-shrink-0" />
                    <span className="text-sm font-medium">{infoMessage}</span>
                  </div>
                )}

                {error && (
                  <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-600">
                    <FaTimesCircle className="text-lg flex-shrink-0" />
                    <span className="text-sm font-medium">{error}</span>
                  </div>
                )}

                {success && (
                  <div className="mb-4 p-3.5 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3 text-green-600">
                    <FaCheckCircle className="text-lg flex-shrink-0" />
                    <span className="text-sm font-medium">Login successful! Redirecting...</span>
                  </div>
                )}

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-3">
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative group">
                      <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors" />
                      <input
                        type="email"
                        name="email"
                        autoComplete="username"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full rounded-2xl border border-pink-100 bg-white/90 pl-12 pr-4 py-3.5 text-sm outline-none transition-all duration-300 focus:border-sky-300 focus:ring-4 focus:ring-sky-100 hover:shadow-lg"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Password
                    </label>
                    <div className="relative group">
                      <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="w-full rounded-2xl border border-pink-100 bg-white/90 pl-12 pr-12 py-3.5 text-sm outline-none transition-all duration-300 focus:border-sky-300 focus:ring-4 focus:ring-sky-100 hover:shadow-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-500 transition-colors"
                      >
                        {showPassword ? <FaEyeSlash className="text-lg" /> : <FaEye className="text-lg" />}
                      </button>
                    </div>

                    {/* Password Requirements */}
                    {formData.password && (
                      <div className="mt-2.5 space-y-1 bg-white/50 backdrop-blur-sm rounded-xl p-3">
                        <p className="text-xs font-medium text-gray-600 mb-1.5">Password must contain:</p>
                        <Requirement met={passwordErrors.length} text="8+ characters" />
                        <Requirement met={passwordErrors.uppercase} text="Uppercase letter" />
                        <Requirement met={passwordErrors.lowercase} text="Lowercase letter" />
                        <Requirement met={passwordErrors.number} text="Number" />
                        <Requirement met={passwordErrors.special} text="Special character" />
                      </div>
                    )}
                  </div>

                  {/* Forgot Password */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4 rounded border-pink-300 text-pink-500 focus:ring-pink-400" />
                      <span className="text-xs text-gray-500">Remember me</span>
                    </div>
                    <Link
  to="/forgot-password"
  className="text-sm text-pink-500 hover:text-pink-600 font-medium transition-colors"
>
  Forgot Password?
</Link>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 py-3.5 text-base font-bold text-white shadow-lg hover:shadow-pink-300/50 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <span className="animate-spin">⏳</span>
                        Signing In...
                      </>
                    ) : (
                      <>
                        Sign In
                        <FaArrowRight />
                      </>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="flex items-center my-4">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                  <span className="px-4 text-gray-400 font-medium text-xs">Secure Login</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                </div>

                {/* Register Link */}
                <p className="text-center text-gray-600 text-sm">
                  Don't have an account?{" "}
                  <Link
                    to="/register"
                    className="font-bold text-pink-500 hover:text-pink-600 transition duration-300 inline-flex items-center gap-1 group"
                  >
                    Create Account
                    <FaUserPlus className="text-xs group-hover:translate-x-1 transition-transform" />
                  </Link>
                </p>

                {/* Security Badge */}
                <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-gray-400">
                  <FaShieldAlt className="text-pink-400" />
                  <span>Your data is encrypted and secure</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style >{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

// Password Requirement Component
const Requirement = ({ met, text }) => (
  <div className="flex items-center gap-2 text-xs">
    {met ? (
      <FaCheckCircle className="text-green-500 text-sm" />
    ) : (
      <FaTimesCircle className="text-gray-300 text-sm" />
    )}
    <span className={met ? "text-green-600" : "text-gray-400"}>
      {text}
    </span>
  </div>
);

export default Login;
