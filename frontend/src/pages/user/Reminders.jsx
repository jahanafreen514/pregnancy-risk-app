import React, { useEffect, useState, useCallback, useMemo } from "react";
import UserSidebar from "../../components/UserSidebar";
import bg from "../../assets/images/bg.png";
import { apiUrl } from "../../config/runtime";
import { 
  FaBell, 
  FaTint, 
  FaPills, 
  FaClock, 
  FaPlus, 
  FaTrash, 
  FaPaperPlane, 
  FaCalendarCheck,
  FaCheckCircle,
  FaHeart
} from "react-icons/fa";

export default function Reminders() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ 
    kind: "water", 
    title: "Water intake reminder", 
    message: "Time to drink water and stay hydrated.", 
    time_of_day: "09:00" 
  });
  const [message, setMessage] = useState("");
  const [testingId, setTestingId] = useState("");

  const headers = useMemo(
    () => ({ 
      "Content-Type": "application/json", 
      Authorization: `Bearer ${localStorage.getItem("token") || localStorage.getItem("access_token") || ""}` 
    }), 
    []
  );

  const load = useCallback(async () => {
    try {
      const response = await fetch(apiUrl("/reminders"), { headers });
      if (response.ok) {
        setItems(await response.json());
      } else {
        setMessage("Unable to load reminders.");
      }
    } catch {
      setMessage("Network error loading reminders.");
    }
  }, [headers]);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch(apiUrl("/reminders"), { 
        method: "POST", 
        headers, 
        body: JSON.stringify(form) 
      });
      const data = await response.json();
      setMessage(
        response.ok 
          ? "Daily reminder saved. It will continue every day until you delete it." 
          : data.detail || "Unable to save reminder."
      );
      if (response.ok) {
        load();
      }
    } catch {
      setMessage("Error saving reminder.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this daily reminder?")) return;
    try {
      await fetch(apiUrl(`/reminders/${id}`), { method: "DELETE", headers });
      load();
    } catch {
      setMessage("Error deleting reminder.");
    }
  };

  const test = async (id) => {
    setTestingId(id);
    try {
      const response = await fetch(apiUrl(`/reminders/${id}/test`), { method: "POST", headers });
      const data = await response.json();
      setMessage(response.ok ? data.message : data.detail || "Unable to send test reminder.");
    } catch {
      setMessage("Error sending test reminder.");
    } finally {
      setTestingId("");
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

      <div className="relative z-10 flex-1 px-4 py-5 pt-20 sm:px-6 lg:ml-64 lg:px-8 xl:px-10 lg:pt-8 min-h-screen overflow-y-auto">
        <div className="mx-auto max-w-[1550px]">
          {/* Header Bar */}
          <section className="mb-6 rounded-3xl border border-white/60 bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 p-6 shadow-[0_8px_32px_rgba(244,114,182,0.08)] backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center text-white text-xl shadow-md shadow-pink-200">
                <FaBell className="animate-bounce" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-500">GlowCare Wellness Routine</p>
                <h1 className="mt-0.5 text-3xl font-extrabold bg-gradient-to-r from-pink-600 to-sky-600 bg-clip-text text-transparent">
                  Daily Reminders
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Automated notifications to maintain consistent hydration, medication adherence, and rest.
                </p>
              </div>
            </div>
          </section>

          {/* Create Reminder Console */}
          <form 
            onSubmit={create} 
            className="grid gap-4 rounded-3xl border border-white/70 bg-gradient-to-br from-pink-500/5 via-white/75 to-sky-500/5 p-6 shadow-xl backdrop-blur-2xl md:grid-cols-2"
          >
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">Reminder Category</label>
              <div className="relative">
                <select 
                  value={form.kind} 
                  onChange={event => setForm({ 
                    ...form, 
                    kind: event.target.value, 
                    title: event.target.value === "water" ? "Water intake reminder" : "Medication reminder",
                    message: event.target.value === "water" ? "Time to drink water and stay hydrated." : "Time to take your scheduled prenatal prescription."
                  })} 
                  className="w-full rounded-2xl border border-white/80 bg-white/70 p-3.5 text-sm font-semibold text-gray-700 shadow-xs focus:ring-2 focus:ring-pink-400 focus:outline-none"
                >
                  <option value="water">💧 Water Intake (Hydration)</option>
                  <option value="medication">💊 Medication & Vitamins</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">Daily Time of Day</label>
              <div className="relative">
                <input 
                  type="time" 
                  value={form.time_of_day} 
                  onChange={event => setForm({ ...form, time_of_day: event.target.value })} 
                  className="w-full rounded-2xl border border-white/80 bg-white/70 p-3.5 text-sm font-semibold text-gray-700 shadow-xs focus:ring-2 focus:ring-pink-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">Notification Title</label>
              <input 
                required 
                value={form.title} 
                onChange={event => setForm({ ...form, title: event.target.value })} 
                className="w-full rounded-2xl border border-white/80 bg-white/70 p-3.5 text-sm font-medium text-gray-700 shadow-xs focus:ring-2 focus:ring-pink-400 focus:outline-none placeholder-gray-400" 
                placeholder="e.g. Drink 1 Glass of Water"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">Custom Prompt Message</label>
              <input 
                required 
                value={form.message} 
                onChange={event => setForm({ ...form, message: event.target.value })} 
                className="w-full rounded-2xl border border-white/80 bg-white/70 p-3.5 text-sm font-medium text-gray-700 shadow-xs focus:ring-2 focus:ring-pink-400 focus:outline-none placeholder-gray-400" 
                placeholder="e.g. Time for your 2:00 PM hydration interval"
              />
            </div>

            <button 
              type="submit"
              className="rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 p-3.5 font-bold text-white shadow-md shadow-pink-200/70 hover:from-pink-600 hover:to-sky-500 hover:scale-[1.01] transition-all duration-300 md:col-span-2 flex items-center justify-center gap-2"
            >
              <FaPlus />
              Save Daily Reminder
            </button>
          </form>

          {message && (
            <div className="mt-4 rounded-2xl border border-sky-200/80 bg-sky-50/80 p-4 text-sm font-medium text-sky-800 backdrop-blur-md flex items-center gap-2">
              <FaCheckCircle className="text-sky-500 flex-shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {/* Active Reminders List */}
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <FaClock className="text-pink-500" />
                Active Daily Schedule
              </h2>
              <span className="rounded-full bg-pink-100 px-3.5 py-1 text-xs font-bold text-pink-600 border border-pink-200">
                {items.length} Reminders
              </span>
            </div>

            <div className="space-y-3.5">
              {items.map(item => (
                <div 
                  key={item.id} 
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-gradient-to-br from-pink-500/5 via-white/80 to-sky-500/5 p-5 shadow-[0_4px_20px_rgba(244,114,182,0.06)] backdrop-blur-xl hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg shadow-xs border ${
                      item.kind === "water" 
                        ? "bg-sky-50 text-sky-500 border-sky-100" 
                        : "bg-pink-50 text-pink-500 border-pink-100"
                    }`}>
                      {item.kind === "water" ? <FaTint /> : <FaPills />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <b className="text-gray-800 text-base">{item.title}</b>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          {item.time_of_day}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">
                        Repeats every day · {item.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => test(item.id)} 
                      disabled={testingId === item.id}
                      className="rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 px-3.5 py-2 text-xs font-bold border border-purple-100 transition-all flex items-center gap-1.5"
                    >
                      <FaPaperPlane className="text-[10px]" />
                      {testingId === item.id ? "Sending..." : "Test now"}
                    </button>
                    <button 
                      onClick={() => remove(item.id)} 
                      className="rounded-xl bg-red-50 hover:bg-red-100 text-red-600 px-3.5 py-2 text-xs font-bold border border-red-100 transition-all flex items-center gap-1.5"
                    >
                      <FaTrash className="text-[10px]" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {items.length === 0 && (
                <div className="rounded-3xl border border-dashed border-pink-200/80 bg-white/60 p-10 text-center backdrop-blur-md">
                  <FaBell className="mx-auto text-3xl text-pink-300 mb-2" />
                  <p className="text-sm font-semibold text-gray-700">No scheduled reminders yet</p>
                  <p className="text-xs text-gray-400 mt-1">Configure your first water or prenatal medication reminder using the form above.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
