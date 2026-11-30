import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../../config/runtime";
import {
  FaHeartbeat,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaUserPlus,
  FaBaby,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import motherCutout from "../../assets/images/mother-cutout.png";
import CountryCodeSelector from "../../components/CountryCodeSelector";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    countryCode: "+91",
    phone: "",
    password: "",
    confirmPassword: "",
    selectedDoctor:""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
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
  };
const handleSubmit = async (e) => {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    setError("Passwords do not match");
    return;
  }

  setIsLoading(true);
  setError("");

  try {

    const response = await fetch(
      apiUrl("/auth/register"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: "user",
          countryCode: formData.countryCode,
          phone: formData.phone,
          selectedDoctor: formData.selectedDoctor
        }),
      }
    );


    const data = await response.json();


    if (!response.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : JSON.stringify(data.detail)
      );
    }


    console.log("REGISTER RESPONSE:", data);


    // Keep token keys consistent with the authenticated API interceptor.
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);


    localStorage.setItem(
      "currentUser",
      JSON.stringify(data.user)
    );


    setSuccess(true);


    setTimeout(() => {
      navigate(`/verify-email?email=${encodeURIComponent(formData.email)}`);
    }, 1000);


  } catch(error) {

    console.error(error);
    setError(error.message);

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
      <div className="absolute inset-0 bg-white/70 backdrop-blur-sm"></div>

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
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center min-h-[80vh]">
          {/* LEFT PANEL - Mother Cutout with Enhanced 3D Shapes */}
          <div className="hidden lg:flex lg:col-span-5 flex-col items-center justify-center relative select-none">
            {/* Top Brand Link */}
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
              <div className="absolute -top-2 left-4 z-20 w-16 h-16 rounded-full bg-gradient-to-tr from-pink-400/50 via-white/80 to-purple-300/40 backdrop-blur-2xl border-2 border-white/90 shadow-2xl shadow-pink-300/50 flex items-center justify-center animate-float pointer-events-none">
                <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-xs">
                  <FaHeartbeat className="text-pink-500 text-sm animate-pulse" />
                </div>
              </div>

              {/* Floating 3D Glass Badge (Bottom Right) */}
              <div 
                className="absolute -bottom-2 right-2 z-20 bg-white/90 backdrop-blur-2xl border-2 border-white/90 rounded-2xl px-4 py-2.5 shadow-2xl shadow-sky-200/60 flex items-center gap-2.5 animate-float pointer-events-none"
                style={{ animationDelay: "1.5s" }}
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-400 flex items-center justify-center text-white shadow-sm">
                  <FaBaby className="text-xs" />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-slate-800">Pregnancy Journey</p>
                  <p className="text-[10px] font-bold text-sky-600">Weekly Milestones</p>
                </div>
              </div>

              {/* Floating 3D Glass Pill (Top Right) */}
              <div 
                className="absolute top-8 -right-2 z-20 bg-white/85 backdrop-blur-2xl border-2 border-white/90 rounded-full px-3.5 py-1.5 shadow-lg shadow-pink-200/50 flex items-center gap-1.5 animate-float pointer-events-none"
                style={{ animationDelay: "2.2s" }}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[11px] font-extrabold text-slate-700">Trusted by 10k+ Mothers</span>
              </div>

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
                Join thousands of mothers tracking pregnancy milestones safely
              </p>
            </div>
          </div>

          {/* RIGHT PANEL - Register Card */}
          <div className="lg:col-span-7 flex justify-center items-center">
            <div className="relative w-full max-w-lg">
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-pink-300 via-pink-200 to-sky-300 blur-2xl opacity-60 animate-pulse"></div>
              <div className="relative bg-white/85 backdrop-blur-3xl rounded-[32px] border-2 border-white/90 shadow-2xl p-6 sm:p-8 hover:shadow-pink-300/20 transition-all duration-500 w-full">
                
                <div className="flex justify-center mb-3">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-pink-300 blur-2xl opacity-60 animate-pulse"></div>
                    <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 flex items-center justify-center shadow-2xl animate-float">
                      <FaHeartbeat className="text-white text-xl animate-pulse" />
                    </div>
                  </div>
                </div>

                <h2 className="text-xl font-extrabold text-center bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                  Create Account
                </h2>
                <p className="text-center text-gray-500 text-xs mt-1 mb-4">
                  Join us to start your health journey
                </p>

                {error && (
                  <div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600">
                    <FaTimesCircle className="text-sm flex-shrink-0" />
                    <span className="text-xs font-medium">{error}</span>
                  </div>
                )}

                {success && (
                  <div className="mb-3 p-2.5 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-600">
                    <FaCheckCircle className="text-sm flex-shrink-0" />
                    <span className="text-xs font-medium">Registration successful! Redirecting...</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <div className="relative group">
                      <FaUser className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors text-sm" />
                      <input
                        type="text"
                        name="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-pink-100 bg-white/90 pl-10 pr-3.5 py-2.5 text-sm outline-none transition-all duration-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-100 hover:shadow-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <div className="relative group">
                      <FaEnvelope className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors text-sm" />
                      <input
                        type="email"
                        name="email"
                        placeholder="gayatri@gmail.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-pink-100 bg-white/90 pl-10 pr-3.5 py-2.5 text-sm outline-none transition-all duration-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-100 hover:shadow-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <div className="flex gap-1.5">
                      <div className="w-28 flex-shrink-0">
                        <CountryCodeSelector
                          value={formData.countryCode}
                          onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                        />
                      </div>
                      <div className="flex-1 relative group">
                        <FaPhone className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors text-sm" />
                        <input
                          type="tel"
                          name="phone"
                          placeholder="Phone number"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-pink-100 bg-white/90 pl-10 pr-3.5 py-2.5 text-sm outline-none transition-all duration-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-100 hover:shadow-md"
                        />
                      </div>
                    </div>
                  </div>
                  <select

name="selectedDoctor"

value={formData.selectedDoctor}

onChange={handleChange}

className="w-full border rounded-xl p-3"

>

<option value="">
Select Checkup Doctor
</option>


<option value="doctor@gmail.com">
Dr. John - Gynecologist
</option>


<option value="doctor2@gmail.com">
Dr. Priya - Pregnancy Specialist
</option>


</select>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Password *
                      </label>
                      <div className="relative group">
                        <FaLock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors text-sm" />
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          placeholder="Create password"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-pink-100 bg-white/90 pl-10 pr-10 py-2.5 text-sm outline-none transition-all duration-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-100 hover:shadow-md"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-500 transition-colors"
                        >
                          {showPassword ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Confirm *
                      </label>
                      <div className="relative group">
                        <FaLock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors text-sm" />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          placeholder="Confirm"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-pink-100 bg-white/90 pl-10 pr-10 py-2.5 text-sm outline-none transition-all duration-300 focus:border-sky-300 focus:ring-2 focus:ring-sky-100 hover:shadow-md"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-500 transition-colors"
                        >
                          {showConfirmPassword ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password Requirements */}
                  {formData.password && (
                    <div className="mt-1 space-y-0.5 bg-white/50 backdrop-blur-sm rounded-xl p-2.5">
                      <p className="text-[10px] font-medium text-gray-600">Password must contain:</p>
                      <div className="grid grid-cols-2 gap-0.5">
                        <Requirement met={passwordErrors.length} text="8+ characters" />
                        <Requirement met={passwordErrors.uppercase} text="Uppercase" />
                        <Requirement met={passwordErrors.lowercase} text="Lowercase" />
                        <Requirement met={passwordErrors.number} text="Number" />
                        <Requirement met={passwordErrors.special} text="Special" />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 py-2.5 text-sm font-bold text-white shadow-md hover:shadow-pink-300/50 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <span className="animate-spin text-sm">⏳</span>
                        Creating...
                      </>
                    ) : (
                      <>
                        Create Account
                        <FaUserPlus className="text-sm" />
                      </>
                    )}
                  </button>
                </form>

                <div className="flex items-center my-3.5">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                  <span className="px-2.5 text-gray-400 font-medium text-[10px]">Secure</span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                </div>

                <p className="text-center text-gray-600 text-xs">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-bold text-pink-500 hover:text-pink-600 transition duration-300 inline-flex items-center gap-1 group"
                  >
                    Sign In
                    <FaArrowRight className="text-[10px] group-hover:translate-x-1 transition-transform" />
                  </Link>
                </p>

                <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
                  <FaShieldAlt className="text-pink-400 text-xs" />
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
          50% { transform: translateY(-8px); }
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
  <div className="flex items-center gap-1.5 text-[10px]">
    {met ? (
      <FaCheckCircle className="text-green-500 text-[10px]" />
    ) : (
      <FaTimesCircle className="text-gray-300 text-[10px]" />
    )}
    <span className={met ? "text-green-600" : "text-gray-400"}>
      {text}
    </span>
  </div>
);

export default Register;
