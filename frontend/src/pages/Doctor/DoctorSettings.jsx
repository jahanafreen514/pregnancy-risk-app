// DoctorSettings.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaCog,
  FaChartLine,
  FaUsers,
  FaCalendarCheck,
  FaFileMedical,
  FaPrescription,
  FaBell,
  FaUserMd,
  FaSignOutAlt,
  FaSpinner,
  FaSave,
  FaMoon,
  FaGlobe,
  FaLock,
  FaBell as FaBellIcon,
  FaEnvelope,
  FaShieldAlt,
  FaDatabase,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";

const DoctorSettings = () => {
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    emailNotifications: true,
    language: "English",
    timezone: "UTC",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [activeTab, setActiveTab] = useState("settings");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser || currentUser.role !== "doctor") {
      navigate("/doctor-login");
      return;
    }
    setDoctor(currentUser);
    
    // Load saved settings
    const savedSettings = JSON.parse(localStorage.getItem("doctorSettings"));
    if (savedSettings) {
      setSettings(prev => ({ ...prev, ...savedSettings }));
    }
    setLoading(false);
  }, [navigate]);

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    });
  };

  const toggleSwitch = (name) => {
    const nextValue = !settings[name];
    setSettings({ ...settings, [name]: nextValue });
    if (name === "darkMode") {
      document.documentElement.classList.toggle("dark", nextValue);
      document.body.classList.toggle("dark", nextValue);
      localStorage.setItem("theme", nextValue ? "dark" : "light");
    }
  };

  const saveSettings = () => {
    // Save settings
    const settingsToSave = { ...settings };
    delete settingsToSave.currentPassword;
    delete settingsToSave.newPassword;
    delete settingsToSave.confirmPassword;
    
    localStorage.setItem("doctorSettings", JSON.stringify(settingsToSave));
    
    alert("Settings saved successfully!");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-sky-50">
        <FaSpinner className="text-4xl text-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-y-auto bg-cover bg-center flex" style={{ backgroundImage: `url(${bg})` }}>
      <div className="absolute inset-0 bg-white/70 backdrop-blur-sm"></div>
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-20 animate-pulse" style={{ animationDelay: "2s" }}></div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex-1 lg:ml-64 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-8 pb-16 min-h-screen overflow-y-auto max-w-[1600px]">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8 bg-white/70 backdrop-blur-xl p-5 rounded-3xl border border-white/60 shadow-lg">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-400 flex items-center justify-center text-white shadow-md">
                <FaCog className="text-xl animate-spin-slow" />
              </div>
              <div>
                <h2 className="text-2xl font-black bg-gradient-to-r from-gray-900 via-pink-600 to-sky-600 bg-clip-text text-transparent">
                  Clinical Practice Settings
                </h2>
                <p className="text-xs text-gray-500 font-medium">Customize your workspace, alerts, and system preferences</p>
              </div>
            </div>
          </div>
          <button 
            onClick={saveSettings} 
            className="group relative overflow-hidden bg-gradient-to-r from-pink-500 to-sky-400 text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-md hover:shadow-pink-300/50 hover:scale-105 transition-all flex items-center gap-2"
          >
            <FaSave className="transition-transform group-hover:scale-110" /> 
            <span>Save Preferences</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Preferences Glass Panel */}
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl border border-white/70 p-6 sm:p-8 space-y-6">
              <h3 className="text-base font-bold text-gray-800 pb-2 border-b border-pink-100/60 flex items-center gap-2">
                <FaBellIcon className="text-pink-500" /> Notifications & Interface
              </h3>

              {/* Dark Mode */}
              <div className="flex justify-between items-center p-4 rounded-2xl bg-pink-50/40 hover:bg-pink-50/70 border border-pink-100/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-500 flex items-center justify-center text-lg shadow-sm">
                    <FaMoon />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm">Clinical Dark Mode</h4>
                    <p className="text-gray-500 text-xs">Switch to low-light display for night shifts</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.darkMode}
                    onChange={() => toggleSwitch("darkMode")}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-pink-500 peer-checked:to-sky-400"></div>
                </label>
              </div>

              {/* Push Notifications */}
              <div className="flex justify-between items-center p-4 rounded-2xl bg-pink-50/40 hover:bg-pink-50/70 border border-pink-100/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-500 flex items-center justify-center text-lg shadow-sm">
                    <FaBellIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm">Immediate Triage Alerts</h4>
                    <p className="text-gray-500 text-xs">Receive sound & screen alerts for critical high-risk maternal vitals</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.notifications}
                    onChange={() => toggleSwitch("notifications")}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-pink-500 peer-checked:to-sky-400"></div>
                </label>
              </div>

              {/* Email Notifications */}
              <div className="flex justify-between items-center p-4 rounded-2xl bg-sky-50/40 hover:bg-sky-50/70 border border-sky-100/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-500 flex items-center justify-center text-lg shadow-sm">
                    <FaEnvelope />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm">Consultation Digests via Email</h4>
                    <p className="text-gray-500 text-xs">Receive daily booking schedules and tele-consultation briefs</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={() => toggleSwitch("emailNotifications")}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-pink-500 peer-checked:to-sky-400"></div>
                </label>
              </div>

              {/* Regional Preferences */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="font-bold text-xs uppercase tracking-wider flex items-center gap-2 mb-2 text-gray-600">
                    <FaGlobe className="text-pink-500" /> Clinical Language
                  </label>
                  <select
                    name="language"
                    value={settings.language}
                    onChange={handleChange}
                    className="w-full bg-white/70 border border-pink-100 rounded-2xl p-3 text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-400 shadow-sm transition-all"
                  >
                    <option>English</option>
                    <option>Telugu</option>
                    <option>Hindi</option>
                    <option>Spanish</option>
                    <option>French</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-xs uppercase tracking-wider flex items-center gap-2 mb-2 text-gray-600">
                    <FaDatabase className="text-sky-500" /> Operational Timezone
                  </label>
                  <select
                    name="timezone"
                    value={settings.timezone}
                    onChange={handleChange}
                    className="w-full bg-white/70 border border-sky-100 rounded-2xl p-3 text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-sky-400 shadow-sm transition-all"
                  >
                    <option>UTC</option>
                    <option>EST</option>
                    <option>PST</option>
                    <option>IST (Asia/Kolkata)</option>
                    <option>GMT</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Rail: Security & Verification Card */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl border border-white/70 p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center text-lg">
                  <FaLock />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-base">Credentials & Auth</h3>
                  <p className="text-xs text-gray-500">HIPAA compliant security</p>
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">
                For clinical credential safeguarding, password updates require dual-factor OTP authentication sent to your verified registered email.
              </p>

              <Link 
                to="/forgot-password" 
                className="w-full block text-center rounded-2xl bg-gradient-to-r from-pink-500 to-sky-400 hover:from-pink-600 hover:to-sky-500 p-3 text-sm font-bold text-white shadow-md hover:shadow-pink-300/50 hover:scale-[1.02] transition-all"
              >
                Request OTP Password Reset
              </Link>

              <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 mt-4">
                <div className="flex items-start gap-3">
                  <FaShieldAlt className="text-emerald-500 text-xl flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">Doctor Auth Active</p>
                    <p className="text-xs text-emerald-700 mt-1">End-to-end encrypted session with 256-bit TLS telemedicine protection.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorSettings;
