import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { Link } from "react-router-dom";
import {
  Settings,
  Save,
  Moon,
  Bell,
  Globe,
  Shield,
  Key,
  Mail,
  Lock,
  Database
} from "lucide-react";

const AdminSettings = () => {
  const [, setAdmin] = useState(null);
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

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    setAdmin(currentUser);
    const saved = JSON.parse(localStorage.getItem("adminSettings"));
    if (saved) {
      setSettings(prev => ({ ...prev, ...saved }));
    }
  }, []);

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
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
    const settingsToSave = { ...settings };
    delete settingsToSave.currentPassword;
    delete settingsToSave.newPassword;
    delete settingsToSave.confirmPassword;
    
    localStorage.setItem("adminSettings", JSON.stringify(settingsToSave));
    alert("Admin preferences saved successfully!");
  };

  return (
    <AdminLayout activeTab="settings">
      <div className="space-y-8">
        {/* Header Ribbon */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white/80 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl shadow-xl border border-white/70">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-400 flex items-center justify-center text-white text-xl shadow-md">
                <Settings className="w-6 h-6 animate-spin-slow" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-gray-900 via-pink-600 to-sky-600 bg-clip-text text-transparent">
                  Administration System Settings
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
                  Platform telemetry frequencies, admin security, and localization
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={saveSettings}
            className="group flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-sky-400 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-pink-300/50 hover:scale-105 transition-all"
          >
            <Save className="w-3.5 h-3.5 transition-transform group-hover:scale-110" />
            <span>Save Preferences</span>
          </button>
        </div>

        {/* Settings Body */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl border border-white/70 p-6 sm:p-8 space-y-6">
              <h3 className="text-base font-bold text-slate-800 pb-2 border-b border-pink-100/60 flex items-center gap-2">
                <Bell className="w-4 h-4 text-pink-500" /> Notifications & Interface
              </h3>

              {/* Dark Mode */}
              <div className="flex justify-between items-center p-4 rounded-2xl bg-pink-50/40 hover:bg-pink-50/70 border border-pink-100/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-500 flex items-center justify-center text-lg shadow-sm">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Admin Dark Mode</h4>
                    <p className="text-slate-500 text-xs">Switch to high-contrast night console</p>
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
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Critical Triage Alert Banner</h4>
                    <p className="text-slate-500 text-xs">Sound emergency chimes when high-risk prediction is recorded</p>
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
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Daily System Health Email Digest</h4>
                    <p className="text-slate-500 text-xs">Summary of new doctor applications, feedbacks, and error logs</p>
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
                  <label className="font-bold text-xs uppercase tracking-wider flex items-center gap-2 mb-2 text-slate-600">
                    <Globe className="w-3.5 h-3.5 text-pink-500" /> Platform Locale
                  </label>
                  <select
                    name="language"
                    value={settings.language}
                    onChange={handleChange}
                    className="w-full bg-white/70 border border-pink-100 rounded-2xl p-3 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-400 shadow-sm transition-all"
                  >
                    <option>English</option>
                    <option>Telugu</option>
                    <option>Hindi</option>
                    <option>Spanish</option>
                    <option>French</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-xs uppercase tracking-wider flex items-center gap-2 mb-2 text-slate-600">
                    <Database className="w-3.5 h-3.5 text-sky-500" /> Server Timezone
                  </label>
                  <select
                    name="timezone"
                    value={settings.timezone}
                    onChange={handleChange}
                    className="w-full bg-white/70 border border-sky-100 rounded-2xl p-3 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400 shadow-sm transition-all"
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

          {/* Right Rail: Security */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl border border-white/70 p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center text-lg">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Admin Credentials</h3>
                  <p className="text-xs text-slate-500">Dual-factor OTP authentication</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Administrative security requires verified OTP credentials dispatched to your super-admin email address before credentials can be rotated.
              </p>

              <Link 
                to="/forgot-password" 
                className="w-full block text-center rounded-2xl bg-gradient-to-r from-pink-500 to-sky-400 hover:from-pink-600 hover:to-sky-500 p-3 text-xs font-bold text-white shadow-md hover:shadow-pink-300/50 hover:scale-[1.02] transition-all"
              >
                Change Admin Password with OTP
              </Link>

              <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 mt-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-emerald-800 uppercase tracking-wide">Root Privileges Active</p>
                    <p className="text-xs text-emerald-700 mt-1">Super-admin session with unrestricted multi-tenant oversight.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
