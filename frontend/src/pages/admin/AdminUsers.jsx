import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import {
  Users,
  Search,
  RefreshCw,
  CheckCircle,
  Stethoscope,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Sparkles
} from "lucide-react";
import { apiUrl } from "../../config/runtime";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const response = await fetch(apiUrl("/admin/users"), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await response.json();
      const usersData = Array.isArray(data) ? data : data.users || data.data || [];
      setUsers(usersData);
      setFilteredUsers(usersData);
    } catch (error) {
      console.log("Users loading error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...users];
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(u =>
        u.name?.toLowerCase().includes(search) ||
        u.email?.toLowerCase().includes(search)
      );
    }
    if (roleFilter !== "all") filtered = filtered.filter(user => user.role === roleFilter);
    setFilteredUsers(filtered);
  }, [searchTerm, users, roleFilter]);

  const roleCounts = users.reduce((counts, user) => ({ ...counts, [user.role || "user"]: (counts[user.role || "user"] || 0) + 1 }), { user: 0, doctor: 0, admin: 0 });

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <AdminLayout activeTab="users">
      <div className="space-y-8">
        {/* Header Ribbon */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-white/80 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl shadow-xl border border-white/70">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-400 flex items-center justify-center text-white text-xl shadow-md">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-gray-900 via-pink-600 to-sky-600 bg-clip-text text-transparent">
                  User Directory & Permissions
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
                  Manage patient accounts, medical clinicians, and administrative roles
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={loadUsers}
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-white/80 backdrop-blur-sm border border-pink-100 px-4 py-2.5 text-xs font-bold text-gray-700 shadow-sm hover:bg-pink-50/80 hover:text-pink-600 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-pink-500" : ""}`} />
              <span>Refresh Records</span>
            </button>
            <div className="bg-gradient-to-r from-pink-50 to-sky-50 px-4 py-2.5 rounded-2xl border border-pink-100/60 shadow-sm">
              <span className="text-xs font-bold text-pink-600">{filteredUsers.length} total entries</span>
            </div>
          </div>
        </div>

        {/* Role Selector KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { role: "user", label: "Expectant Mothers", count: roleCounts.user, icon: UserCheck, color: "from-pink-500 to-rose-400" },
            { role: "doctor", label: "Specialist Doctors", count: roleCounts.doctor, icon: Stethoscope, color: "from-purple-500 to-pink-400" },
            { role: "admin", label: "Platform Admins", count: roleCounts.admin, icon: ShieldAlert, color: "from-sky-500 to-cyan-400" }
          ].map(({ role, label, count, icon: Icon, color }) => (
            <button
              key={role}
              onClick={() => setRoleFilter(roleFilter === role ? "all" : role)}
              className={`group relative overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 border ${
                roleFilter === role
                  ? "bg-white/95 border-pink-300 shadow-2xl scale-[1.02] ring-2 ring-pink-400/30"
                  : "bg-white/80 border-white/70 shadow-xl hover:shadow-2xl hover:border-pink-200"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${color} text-white flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                  roleFilter === role ? "bg-pink-100 text-pink-700" : "bg-slate-100 text-slate-500"
                }`}>
                  {roleFilter === role ? "Filtered" : "Filter"}
                </span>
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
              <p className="mt-1 text-3xl font-black text-slate-800">{count}</p>
            </button>
          ))}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white/80 backdrop-blur-2xl p-4 sm:p-5 rounded-3xl shadow-xl border border-white/70 flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[240px] relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by full name, registered email address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-pink-100 bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink-400 text-sm font-medium transition-all"
            />
          </div>
          {roleFilter !== "all" && (
            <button
              onClick={() => setRoleFilter("all")}
              className="text-xs font-bold px-4 py-3 rounded-2xl bg-pink-100 text-pink-700 hover:bg-pink-200 transition-colors"
            >
              Reset Role Filter ✕
            </button>
          )}
        </div>

        {/* Users Table Card */}
        <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-xl border border-white/70 p-6 sm:p-8 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-xs font-semibold">Synchronizing platform user records...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-pink-100/60 pb-3">
                    <th className="text-left py-3 px-4 text-xs font-black text-slate-400 uppercase tracking-wider">Account Details</th>
                    <th className="text-left py-3 px-4 text-xs font-black text-slate-400 uppercase tracking-wider">Primary Email</th>
                    <th className="text-left py-3 px-4 text-xs font-black text-slate-400 uppercase tracking-wider">Role Access</th>
                    <th className="text-left py-3 px-4 text-xs font-black text-slate-400 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50/60">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id || user._id || user.email}
                      className="hover:bg-pink-50/40 transition-colors duration-200 group"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-400 via-rose-300 to-sky-300 flex items-center justify-center text-white font-bold text-xs shadow-sm group-hover:scale-105 transition-transform">
                            {getInitials(user.name)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 text-sm block">{user.name || "Unknown"}</span>
                            <span className="text-[11px] text-slate-400">ID: {(user.id || user._id || "usr").toString().slice(-6)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-600 font-medium text-xs sm:text-sm">{user.email}</td>
                      <td className="py-4 px-4">
                        <span className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                          user.role === "doctor" ? "bg-purple-100 text-purple-700 border border-purple-200/60" :
                          user.role === "admin" ? "bg-sky-100 text-sky-700 border border-sky-200/60" :
                          "bg-pink-100 text-pink-700 border border-pink-200/60"
                        }`}>
                          {user.role || "User"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200/60 inline-flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Active
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-center py-16 text-slate-400">
                        <Users className="w-12 h-12 mx-auto mb-2 opacity-30 text-pink-500" />
                        <p className="text-sm font-semibold">No matching user accounts discovered.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminUsers;
