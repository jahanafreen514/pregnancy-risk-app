import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { apiUrl } from "../../config/runtime";
import {
  MessageSquare,
  Search,
  RefreshCw,
  Star,
  Trash2,
  Heart,
  MessageCircle,
  ThumbsUp,
  Sparkles
} from "lucide-react";

const AdminFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(apiUrl("/feedback"), {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (!response.ok) throw new Error("Unable to load feedback");
      const feedbackList = await response.json();
      setFeedbacks(feedbackList.map(item => ({ 
        ...item, 
        userName: item.user_name, 
        date: new Date(item.created_at).toLocaleString() 
      })));
    } catch (error) {
      console.error(error);
      setError(error.message || "Unable to load feedback. Sign in again as admin and retry.");
      setFeedbacks([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteFeedback = async (id) => {
    if (!window.confirm("Delete this patient feedback?")) return;
    const response = await fetch(apiUrl(`/feedback/${id}`), {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    if (response.ok) loadFeedbacks();
  };

  useEffect(() => {
    let filtered = [...feedbacks];
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(f =>
        f.userName?.toLowerCase().includes(search) ||
        f.comment?.toLowerCase().includes(search)
      );
    }
    setFilteredFeedbacks(filtered);
  }, [searchTerm, feedbacks]);

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-3.5 h-3.5 inline ${i < rating ? "text-amber-400 fill-amber-400" : "text-slate-200"}`}
      />
    ));
  };

  return (
    <AdminLayout activeTab="feedback">
      <div className="space-y-8">
        {/* Header Ribbon */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-gradient-to-br from-pink-500/10 via-white/55 to-sky-500/10 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl shadow-[0_8px_32px_rgba(244,114,182,0.1)] border border-white/75">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-sky-400 flex items-center justify-center text-white text-xl shadow-md">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-gray-900 via-pink-600 to-sky-600 bg-clip-text text-transparent">
                  Patient & Clinician Reviews
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
                  Real-time sentiment telemetry and maternal care experiences
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadFeedbacks}
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl bg-white/80 border border-pink-100 px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-pink-50 hover:text-pink-600 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-pink-500" : ""}`} />
              <span>Refresh Reviews</span>
            </button>
            <div className="bg-gradient-to-r from-pink-50 to-sky-50 px-4 py-2.5 rounded-2xl border border-pink-100/60 shadow-sm">
              <span className="text-xs font-bold text-pink-600">{filteredFeedbacks.length} submissions</span>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-gradient-to-r from-pink-500/10 via-white/55 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-4 sm:p-5 border border-white/75 shadow-[0_8px_32px_rgba(244,114,182,0.08)] flex items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search feedback by reviewer name or keywords in review..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-pink-100 bg-white/70 backdrop-blur-sm rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs font-bold text-rose-700 shadow-sm">
            {error}
          </div>
        )}

        {/* Feedback List */}
        <div className="bg-gradient-to-br from-pink-500/10 via-white/50 to-sky-500/10 backdrop-blur-3xl rounded-3xl shadow-[0_12px_40px_rgba(244,114,182,0.1)] border border-white/75 p-6 sm:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-xs font-semibold">Aggregating reviews...</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredFeedbacks.map((feedback) => (
                <div 
                  key={feedback.id} 
                  className="group relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/70 via-pink-50/40 to-sky-50/45 p-5 shadow-lg backdrop-blur-2xl transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 hover:border-pink-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-400 to-sky-300 flex items-center justify-center text-white font-black text-xs shadow-sm">
                          {feedback.userName?.charAt(0).toUpperCase() || "M"}
                        </div>
                        <div>
                          <p className="font-extrabold text-sm text-slate-800">{feedback.userName || "Anonymous Mother"}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            {renderStars(feedback.rating || 0)}
                            <span className="text-[11px] font-bold text-slate-400 ml-1">({feedback.rating || 0}/5)</span>
                          </div>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => deleteFeedback(feedback.id)} 
                        aria-label="Delete feedback" 
                        className="text-slate-300 hover:text-rose-500 p-1.5 rounded-xl hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-pink-50/40 p-3 rounded-2xl border border-pink-100/40">
                      "{feedback.comment}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-pink-50 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-100 uppercase tracking-wider text-[10px]">
                      {feedback.sender_type || "User"} · {feedback.category || "General"}
                    </span>
                    <span>{feedback.date || new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              ))}

              {filteredFeedbacks.length === 0 && (
                <div className="col-span-full text-center py-16 text-slate-400">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-30 text-pink-500" />
                  <p className="text-sm font-semibold">No feedback records found.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminFeedback;
