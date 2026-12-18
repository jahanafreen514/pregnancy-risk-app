import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Send, Sparkles, CheckCircle2, AlertCircle, MessageSquareHeart, ArrowLeft } from "lucide-react";
import { apiUrl } from "../../config/runtime";
import bg from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";
import DoctorSidebar from "../../components/DoctorSidebar";

const CATEGORIES = [
  { id: "general", label: "General Experience" },
  { id: "appointment", label: "Appointments" },
  { id: "consultation", label: "Consultation" },
  { id: "app", label: "App Features & AI" },
];

const RATING_LABELS = {
  5: "Excellent!",
  4: "Very Good",
  3: "Good",
  2: "Needs Improvement",
  1: "Poor",
};

export default function Feedback() {
  const role = JSON.parse(localStorage.getItem("currentUser") || "null")?.role;
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState(""); // "success" | "error" | ""
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setMessage("");
    setStatus("");
    setSubmitting(true);
    try {
      const response = await fetch(apiUrl("/feedback"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || localStorage.getItem("access_token") || ""}`,
        },
        body: JSON.stringify({ rating, comment: comment.trim(), category }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("error");
        setMessage(data.detail || "Unable to submit feedback. Please try again.");
        return;
      }
      setComment("");
      setStatus("success");
      setMessage("Thank you! Your feedback was sent securely to the GlowCare administrator.");
    } catch {
      setStatus("error");
      setMessage("Network error while sending feedback. Please try again shortly.");
    } finally {
      setSubmitting(false);
    }
  };

  const dashboardPath = role === "doctor" ? "/doctor-dashboard" : "/dashboard";
  const activeStars = hoverRating || rating;

  return (
    <div className="relative min-h-screen flex overflow-hidden text-slate-700">
      {/* Animated GlowCare Background Layer (same background & live motion as main pages) */}
      <div
        className="fixed inset-0 bg-cover bg-center animate-bgMove z-0 pointer-events-none"
        style={{ backgroundImage: `url(${bg})` }}
      />
      {/* Pastel Frosted Glass Overlay */}
      <div className="fixed inset-0 bg-gradient-to-br from-pink-100/45 via-purple-50/30 to-sky-100/45 backdrop-blur-[3px] z-0 pointer-events-none" />
      {/* Floating Animated Gradient Blobs */}
      <div className="fixed top-6 left-8 w-96 h-96 rounded-full bg-pink-300/25 blur-[140px] animate-pulse z-0 pointer-events-none" />
      <div
        className="fixed bottom-8 right-8 w-[520px] h-[520px] rounded-full bg-sky-300/25 blur-[150px] animate-pulse z-0 pointer-events-none"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="fixed top-1/2 left-1/3 w-80 h-80 rounded-full bg-purple-300/20 blur-[120px] animate-pulse z-0 pointer-events-none"
        style={{ animationDelay: "1s" }}
      />

      {role === "doctor" ? <DoctorSidebar /> : <UserSidebar />}

      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-8 pb-16 lg:ml-64 min-h-screen flex flex-col justify-center max-w-[1600px]">
        <div className="w-full max-w-3xl mx-auto space-y-6">
          {/* Glass Header Ribbon */}
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-br from-pink-500/10 via-white/55 to-sky-500/10 backdrop-blur-2xl border border-white/75 p-5 sm:p-6 shadow-[0_8px_32px_rgba(244,114,182,0.1)]">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 via-pink-400 to-sky-400 text-white flex items-center justify-center shadow-lg shadow-pink-200/60">
                <MessageSquareHeart className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-pink-600 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> GlowCare Experience
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-pink-600 via-purple-600 to-sky-600 bg-clip-text text-transparent">
                  Share Your Feedback
                </h1>
              </div>
            </div>

            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/75 hover:bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-pink-600 border border-white/85 shadow-sm transition-all hover:scale-[1.02]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
          </header>

          {/* Main Frosted Glass Feedback Card */}
          <section className="rounded-3xl bg-gradient-to-br from-pink-500/10 via-white/55 to-sky-500/10 backdrop-blur-3xl border border-white/80 p-6 sm:p-8 shadow-[0_12px_40px_rgba(244,114,182,0.12)]">
            <p className="text-sm text-slate-600 font-medium mb-6 leading-relaxed">
              Your thoughts help us make GlowCare safer, clearer, and more supportive for every expectant mother and clinician.
            </p>

            <form onSubmit={submit} className="space-y-6">
              {/* Interactive Star Rating */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800">
                  How would you rate your experience?
                </label>
                <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white/60 backdrop-blur-md border border-white/85 p-4">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        onMouseEnter={() => setHoverRating(value)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="p-1.5 rounded-xl transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-pink-300"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            value <= activeStars
                              ? "text-amber-400 fill-amber-400 drop-shadow-sm"
                              : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="ml-auto px-3 py-1 rounded-full bg-pink-50/90 border border-pink-200/70 text-xs font-bold text-pink-600">
                    {activeStars} / 5 • {RATING_LABELS[activeStars]}
                  </span>
                </div>
              </div>

              {/* Category Glass Pills */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800">
                  Feedback Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CATEGORIES.map((item) => {
                    const isSelected = category === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCategory(item.id)}
                        className={`rounded-2xl px-3.5 py-2.5 text-xs font-bold transition-all border ${
                          isSelected
                            ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white border-transparent shadow-md shadow-pink-200/60 scale-[1.02]"
                            : "bg-white/65 hover:bg-white/90 text-slate-700 border-white/85"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comments Textarea */}
              <div className="space-y-2">
                <label htmlFor="feedback-comment" className="block text-sm font-bold text-slate-800">
                  Your Comments
                </label>
                <textarea
                  id="feedback-comment"
                  required
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  className="min-h-36 w-full rounded-2xl border border-white/90 bg-white/70 backdrop-blur-md p-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:bg-white/90 focus:border-pink-300 focus:ring-4 focus:ring-pink-100/70 transition-all shadow-inner"
                  placeholder="Tell us what you loved or what we can improve..."
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || !comment.trim()}
                className="w-full rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 py-3.5 px-6 font-extrabold text-sm text-white shadow-lg shadow-pink-200/70 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending Feedback...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Feedback</span>
                  </>
                )}
              </button>
            </form>

            {message && (
              <div
                className={`mt-5 rounded-2xl p-4 text-sm font-semibold flex items-start gap-2.5 backdrop-blur-md border ${
                  status === "success"
                    ? "bg-emerald-50/85 border-emerald-200 text-emerald-800"
                    : "bg-rose-50/85 border-rose-200 text-rose-800"
                }`}
              >
                {status === "success" ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                )}
                <span>{message}</span>
              </div>
            )}
          </section>

          <footer className="text-center text-xs text-slate-500 pt-2">
            <p>© 2026 GlowCare Healthcare Systems — Intelligent Maternal Monitoring Platform</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
