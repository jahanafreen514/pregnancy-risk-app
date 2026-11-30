import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import UserSidebar from "../../components/UserSidebar";
import bg from "../../assets/images/bg.png";
import { apiUrl } from "../../config/runtime";
import { 
  FaCog, 
  FaLanguage, 
  FaBell, 
  FaEnvelope, 
  FaKey, 
  FaCheckCircle, 
  FaShieldAlt,
  FaSave
} from "react-icons/fa";

export default function UserSettings() {
  const [settings, setSettings] = useState({ 
    notificationsEnabled: true, 
    emailNotificationsEnabled: true, 
    language: "en" 
  });
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const headers = useMemo(
    () => ({ 
      "Content-Type": "application/json", 
      Authorization: `Bearer ${localStorage.getItem("token") || ""}` 
    }), 
    []
  );

  useEffect(() => { 
    fetch(apiUrl("/users/me"), { headers })
      .then(response => response.ok ? response.json() : null)
      .then(user => user && setSettings({ 
        notificationsEnabled: user.notifications_enabled !== false, 
        emailNotificationsEnabled: user.email_notifications_enabled !== false, 
        language: user.language || "en" 
      }))
      .catch(() => setMessage("Unable to load settings.")); 
  }, [headers]);

  const save = async event => { 
    event.preventDefault(); 
    setSaving(true);
    try {
      const response = await fetch(apiUrl("/users/me"), { 
        method: "PATCH", 
        headers, 
        body: JSON.stringify(settings) 
      }); 
      setMessage(response.ok ? "Account preferences updated successfully." : "Unable to save settings. Please retry.");
    } catch {
      setMessage("Network error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main 
      className="relative min-h-screen bg-cover bg-center bg-fixed flex" 
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Background Pastel Overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]"></div>
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-25 animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-25 animate-pulse pointer-events-none" style={{ animationDelay: "2s" }}></div>

      <UserSidebar />

      <div className="relative z-10 flex-1 px-4 py-5 pt-20 sm:px-6 lg:ml-64 lg:px-8 xl:px-10 lg:pt-8 min-h-screen overflow-y-auto max-w-[1600px]">
        <section className="mx-auto max-w-3xl rounded-3xl border border-white/70 bg-gradient-to-br from-pink-500/10 via-white/80 to-sky-500/10 p-8 shadow-[0_8px_32px_rgba(244,114,182,0.08)] backdrop-blur-2xl">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white text-xl shadow-md shadow-pink-200">
              <FaCog />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-500">GlowCare Profile & Security</p>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">
                Account Settings
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Manage notifications, language localization, and account verification credentials.
              </p>
            </div>
          </div>

          <form onSubmit={save} className="space-y-4">
            {/* Language Selector */}
            <div className="rounded-2xl border border-white/80 bg-white/60 backdrop-blur-md p-4 shadow-xs">
              <div className="flex items-center gap-2 mb-2">
                <FaLanguage className="text-pink-500 text-lg" />
                <span className="font-bold text-gray-800 text-sm">Preferred Language</span>
              </div>
              <p className="text-xs text-gray-500 mb-2.5">Select your primary communication and notification dialect</p>
              <select 
                value={settings.language} 
                onChange={e => setSettings({ ...settings, language: e.target.value })} 
                className="w-full rounded-xl border border-pink-100 bg-white/90 p-3 text-sm font-semibold text-gray-700 shadow-inner focus:outline-none focus:ring-2 focus:ring-pink-400"
              >
                <option value="en">English (US / UK)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            {/* In-App Notifications */}
            <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/60 backdrop-blur-md p-4 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center text-sm mt-0.5 border border-pink-100">
                  <FaBell />
                </div>
                <div>
                  <span className="font-bold text-gray-800 text-sm block">App Push Notifications</span>
                  <p className="text-xs text-gray-500">Live alerts for critical risk changes, appointment responses, and daily vitals</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={settings.notificationsEnabled} 
                onChange={e => setSettings({ ...settings, notificationsEnabled: e.target.checked })} 
                className="h-5 w-5 accent-pink-500 cursor-pointer rounded"
              />
            </div>

            {/* Email Notifications */}
            <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/60 backdrop-blur-md p-4 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center text-sm mt-0.5 border border-sky-100">
                  <FaEnvelope />
                </div>
                <div>
                  <span className="font-bold text-gray-800 text-sm block">Email Delivery Digest</span>
                  <p className="text-xs text-gray-500">Daily wellness schedule, appointment reminders, and lab report receipts</p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={settings.emailNotificationsEnabled} 
                onChange={e => setSettings({ ...settings, emailNotificationsEnabled: e.target.checked })} 
                className="h-5 w-5 accent-sky-500 cursor-pointer rounded"
              />
            </div>

            <button 
              type="submit"
              disabled={saving}
              className="w-full rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 p-3.5 font-bold text-white shadow-md shadow-pink-200/70 hover:from-pink-600 hover:to-sky-500 hover:scale-[1.01] transition-all duration-300 flex items-center justify-center gap-2 mt-4"
            >
              <FaSave />
              {saving ? "Saving Changes..." : "Save Preferences"}
            </button>
          </form>

          {/* Quick link to password reset */}
          <div className="mt-6 pt-6 border-t border-pink-100/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <FaShieldAlt className="text-emerald-500" />
              <span>Two-factor & OTP secured account</span>
            </div>
            <Link 
              to="/forgot-password" 
              className="rounded-xl bg-sky-50 hover:bg-sky-100 px-4 py-2 text-xs font-bold text-sky-700 border border-sky-100 transition-all flex items-center gap-1.5"
            >
              <FaKey className="text-[10px]" />
              Change Password with Email OTP
            </Link>
          </div>

          {message && (
            <div className="mt-4 rounded-2xl border border-sky-200/80 bg-sky-50/80 p-3.5 text-xs font-semibold text-sky-800 backdrop-blur-md flex items-center gap-2">
              <FaCheckCircle className="text-sky-500 text-sm flex-shrink-0" />
              <span>{message}</span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
