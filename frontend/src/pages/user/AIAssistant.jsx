import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Send,
  Trash2,
  HeartPulse,
  Apple,
  Dumbbell,
  Stethoscope,
  Baby,
  AlertTriangle,
  FileText,
  ShieldCheck,
} from "lucide-react";
import bg from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";
import ChatMessageText from "../../components/ChatMessageText";
import {
  sendChatMessage,
  getChatHistory,
  clearChatHistory,
} from "../../services/aiService";

const TOPIC_CARDS = [
  {
    title: "Pregnancy Symptoms",
    question: "What common pregnancy symptoms are normal and which need urgent care?",
    desc: "Nausea, fatigue, back pain, swelling & warning signs",
    icon: HeartPulse,
    color: "from-pink-500 to-rose-400",
  },
  {
    title: "Pregnancy Care",
    question: "What are the best daily pregnancy care tips across all three trimesters?",
    desc: "Sleep positions, hydration, kick counts & wellbeing",
    icon: Baby,
    color: "from-purple-500 to-pink-400",
  },
  {
    title: "Nutrition & Diet",
    question: "What foods and key nutrients should I focus on during pregnancy?",
    desc: "Folic acid, iron, calcium, healthy snacks & foods to avoid",
    icon: Apple,
    color: "from-emerald-500 to-teal-400",
  },
  {
    title: "Exercise & Activity",
    question: "What exercises and physical activities are safe during pregnancy?",
    desc: "Walking, prenatal yoga, swimming & safety tips",
    icon: Dumbbell,
    color: "from-sky-500 to-blue-400",
  },
  {
    title: "Prenatal Checkups",
    question: "What happens at routine prenatal checkups and which scans or tests are common?",
    desc: "Visit schedule, blood panels, glucose test & ultrasounds",
    icon: Stethoscope,
    color: "from-indigo-500 to-sky-400",
  },
];

const WELCOME_MSG = {
  id: "welcome-full",
  role: "assistant",
  content:
    "Welcome! I'm **GlowCare AI Assistant**, your friendly pregnancy information companion. " +
    "Ask me anything in natural language about:\n" +
    "• **Pregnancy symptoms** & everyday comfort tips\n" +
    "• **Pregnancy care** across each trimester\n" +
    "• **Nutrition & diet** for you and your baby\n" +
    "• **Exercise & physical activity** that fits your stage\n" +
    "• **Prenatal checkups**, routine lab tests & scans\n\n" +
    "*Informational guidance only — always consult your obstetrician or healthcare provider for personal medical advice.*",
  suggested_prompts: [
    "How can I manage morning sickness?",
    "What foods should I avoid during pregnancy?",
    "Safe exercises for lower back pain",
    "What happens at prenatal checkups?",
  ],
  is_urgent: false,
};

function AIAssistant() {
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const items = await getChatHistory("default");
        if (active && items.length > 0) {
          setMessages(items);
        }
      } catch {
        // Keep welcome message gracefully
      } finally {
        if (active) setLoadingHistory(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSend = async (textOverride) => {
    const text = String(textOverride ?? input).trim();
    if (!text || isSending) return;

    setError("");
    setInput("");
    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, { id: tempId, role: "user", content: text }]);
    setIsSending(true);

    try {
      const savedVitals = JSON.parse(localStorage.getItem("patientVitals") || "null");
      const week = savedVitals?.week ? Number(savedVitals.week) : null;
      const res = await sendChatMessage(text, "default", week);

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        res.user_message,
        res.assistant_message,
      ]);
    } catch (err) {
      setError(err.message || "Could not reach GlowCare AI Assistant. Please try again.");
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(text);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = async () => {
    try {
      await clearChatHistory("default");
      setMessages([WELCOME_MSG]);
      setError("");
    } catch (err) {
      setError(err.message || "Could not clear conversation history.");
    }
  };

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const quickPrompts = lastAssistant?.suggested_prompts || [];

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex text-slate-700"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]" />
      <div className="absolute top-6 left-10 w-96 h-96 rounded-full bg-pink-300/20 blur-[140px] pointer-events-none animate-pulse" />
      <div
        className="absolute bottom-8 right-10 w-[500px] h-[500px] rounded-full bg-sky-300/20 blur-[150px] pointer-events-none animate-pulse"
        style={{ animationDelay: "2s" }}
      />

      <UserSidebar />

      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-8 lg:ml-64 min-h-screen flex flex-col gap-5 max-w-[1600px]">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/70 backdrop-blur-md border border-pink-200/60 shadow-xs mb-1">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" />
              <span className="text-xs font-bold text-pink-600">Conversational Maternal Care</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              GlowCare AI Assistant
            </h1>
            <p className="text-sm text-slate-600 font-medium mt-0.5">
              Ask natural-language questions about pregnancy symptoms, care, nutrition, exercise, and prenatal checkups.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              to="/document-explainer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/80 hover:bg-white border border-white/90 text-xs sm:text-sm font-bold text-pink-600 shadow-xs transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>AI Document Explainer</span>
            </Link>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/70 hover:bg-rose-50 border border-white/80 hover:border-rose-200 text-xs sm:text-sm font-bold text-slate-600 hover:text-rose-600 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Chat</span>
            </button>
          </div>
        </header>

        {/* Main Chat Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 items-stretch">
          {/* Topic Starters Rail */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-3 order-2 lg:order-1">
            <div className="bg-gradient-to-br from-pink-500/10 via-white/65 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-4 border border-white/70 shadow-sm space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
                Explore Pregnancy Topics
              </p>
              {TOPIC_CARDS.map((topic) => {
                const Icon = topic.icon;
                return (
                  <button
                    key={topic.title}
                    type="button"
                    onClick={() => handleSend(topic.question)}
                    disabled={isSending}
                    className="w-full text-left rounded-2xl p-3 bg-white/75 hover:bg-white border border-white/90 hover:border-pink-200 hover:shadow-md transition-all flex items-start gap-3 group disabled:opacity-60"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${topic.color} text-white flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-800 group-hover:text-pink-600 transition-colors">
                        {topic.title}
                      </p>
                      <p className="text-xs text-slate-500 leading-snug mt-0.5">{topic.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-amber-50/85 backdrop-blur-md border border-amber-200/80 p-3.5 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900 leading-relaxed">
                GlowCare AI Assistant provides educational information only — it never diagnoses or replaces your doctor. For emergencies (heavy bleeding, severe pain, blurred vision, or no baby movement), seek immediate care.
              </p>
            </div>
          </aside>

          {/* Chat Canvas */}
          <section className="lg:col-span-8 xl:col-span-9 order-1 lg:order-2 flex flex-col bg-gradient-to-br from-white/75 via-pink-50/40 to-sky-50/55 backdrop-blur-2xl rounded-3xl border border-white/80 shadow-[0_12px_40px_rgba(244,114,182,0.1)] overflow-hidden min-h-[520px] max-h-[calc(100vh-12rem)]">
            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {loadingHistory ? (
                <div className="h-full flex items-center justify-center text-sm font-semibold text-slate-500">
                  Loading your conversation...
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isUser && (
                        <div className="w-8 h-8 rounded-2xl bg-gradient-to-br from-pink-500 to-sky-400 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Sparkles className="w-4 h-4" />
                        </div>
                      )}
                      <div
                        className={`max-w-[82%] sm:max-w-[74%] rounded-3xl px-4 sm:px-5 py-3.5 text-sm shadow-xs ${
                          isUser
                            ? "bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white rounded-br-md"
                            : msg.is_urgent
                            ? "bg-rose-50/95 border border-rose-200 text-slate-800 rounded-bl-md"
                            : "bg-white/95 border border-pink-100/80 text-slate-700 rounded-bl-md"
                        }`}
                      >
                        {msg.is_urgent && !isUser && (
                          <div className="flex items-center gap-1.5 text-rose-600 font-extrabold text-xs mb-2">
                            <AlertTriangle className="w-4 h-4" /> Important Safety Notice
                          </div>
                        )}
                        {isUser ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        ) : (
                          <ChatMessageText content={msg.content} />
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {isSending && (
                <div className="flex items-end gap-2.5 justify-start">
                  <div className="w-8 h-8 rounded-2xl bg-gradient-to-br from-pink-500 to-sky-400 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="bg-white/95 border border-pink-100 rounded-3xl rounded-bl-md px-5 py-3.5 flex items-center gap-1.5 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-pink-400 animate-bounce" />
                    <span
                      className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                      style={{ animationDelay: "0.15s" }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-sky-400 animate-bounce"
                      style={{ animationDelay: "0.3s" }}
                    />
                  </div>
                </div>
              )}

              <div ref={scrollRef} />
            </div>

            {/* Follow-up Suggestion Chips */}
            {quickPrompts.length > 0 && !isSending && (
              <div className="px-4 sm:px-5 py-2.5 border-t border-white/70 bg-white/55 flex flex-wrap gap-2">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSend(p)}
                    className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-pink-50 text-pink-700 border border-pink-200/80 shadow-xs transition-all"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div className="px-5 py-2 bg-rose-50 border-t border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3.5 sm:p-4 bg-white/85 border-t border-pink-100/70 flex items-end gap-2.5"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask GlowCare AI Assistant about symptoms, care, nutrition, exercise, or checkups..."
                className="flex-1 resize-none rounded-2xl border border-pink-100 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100/60 max-h-32"
              />
              <button
                type="submit"
                disabled={!input.trim() || isSending}
                aria-label="Send message"
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 text-white font-bold text-sm shadow-md shadow-pink-200/70 hover:scale-[1.02] transition-all disabled:opacity-45 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

export default AIAssistant;
