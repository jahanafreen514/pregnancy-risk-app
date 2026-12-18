import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MessageCircleHeart,
  X,
  Send,
  Sparkles,
  AlertTriangle,
  Maximize2,
  Trash2,
} from "lucide-react";
import ChatMessageText from "./ChatMessageText";
import {
  sendChatMessage,
  getChatHistory,
  clearChatHistory,
} from "../services/aiService";

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm **GlowCare AI Assistant**. Ask me anything about pregnancy symptoms, daily care, nutrition & diet, safe exercise, or prenatal checkups.\n\n*Informational guidance only — not a substitute for your doctor's advice.*",
  suggested_prompts: [
    "What foods should I eat during pregnancy?",
    "How can I manage morning sickness?",
    "What exercises are safe in pregnancy?",
    "What happens at prenatal checkups?",
  ],
  is_urgent: false,
};

export default function FloatingChatbot() {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [error, setError] = useState("");
  const scrollEndRef = useRef(null);
  const inputRef = useRef(null);

  const shouldHide = pathname === "/ai-assistant";

  useEffect(() => {
    if (!isOpen || historyLoaded || shouldHide) return;
    let active = true;
    (async () => {
      try {
        const items = await getChatHistory("default");
        if (active && items.length > 0) {
          setMessages(items);
        }
      } catch {
        // Keep welcome message if offline
      } finally {
        if (active) setHistoryLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [isOpen, historyLoaded, shouldHide]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, messages, isSending]);

  if (shouldHide) return null;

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
      setError(err.message || "Could not send message. Please try again.");
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(text);
    } finally {
      setIsSending(false);
    }
  };

  const handleClear = async () => {
    try {
      await clearChatHistory("default");
      setMessages([WELCOME_MESSAGE]);
      setError("");
    } catch (err) {
      setError(err.message || "Could not clear chat history.");
    }
  };

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const prompts = lastAssistant?.suggested_prompts || [];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Expandable Glassmorphic Chat Window */}
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2.5rem)] max-w-[390px] h-[520px] max-h-[calc(100vh-7rem)] rounded-3xl bg-white/90 backdrop-blur-2xl border border-white/90 shadow-[0_20px_60px_rgba(236,72,153,0.22)] flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-white/25 backdrop-blur-md flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold truncate">GlowCare AI Assistant</p>
                <p className="text-[11px] text-white/90 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse" />
                  Pregnancy Care Helper
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Link
                to="/ai-assistant"
                onClick={() => setIsOpen(false)}
                title="Open full page"
                className="p-1.5 rounded-xl hover:bg-white/20 transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleClear}
                title="Clear conversation"
                className="p-1.5 rounded-xl hover:bg-white/20 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="p-1.5 rounded-xl hover:bg-white/20 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-gradient-to-b from-pink-50/40 via-white/50 to-sky-50/40">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] shadow-xs ${
                      isUser
                        ? "bg-gradient-to-r from-pink-500 to-sky-400 text-white rounded-br-sm"
                        : msg.is_urgent
                        ? "bg-rose-50 border border-rose-200 text-slate-800 rounded-bl-sm"
                        : "bg-white/95 border border-pink-100/80 text-slate-700 rounded-bl-sm"
                    }`}
                  >
                    {msg.is_urgent && !isUser && (
                      <div className="flex items-center gap-1.5 text-rose-600 font-extrabold text-[11px] mb-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Urgent Care Notice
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
            })}

            {isSending && (
              <div className="flex justify-start">
                <div className="bg-white/90 border border-pink-100 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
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

            <div ref={scrollEndRef} />
          </div>

          {/* Suggested Prompts */}
          {prompts.length > 0 && !isSending && (
            <div className="px-3 py-2 bg-white/80 border-t border-pink-100/60 flex gap-1.5 overflow-x-auto no-scrollbar">
              {prompts.slice(0, 3).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200/70 whitespace-nowrap transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="px-3 py-1.5 bg-rose-50 border-t border-rose-200 text-[11px] font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white/95 border-t border-pink-100/70 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms, diet, care..."
              className="flex-1 rounded-xl border border-pink-100 bg-pink-50/40 px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-pink-300 focus:bg-white focus:ring-2 focus:ring-pink-100 text-slate-800 placeholder-slate-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-pink-500 to-sky-400 text-white flex items-center justify-center shadow-md shadow-pink-200/60 hover:scale-105 transition-transform disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close GlowCare AI Assistant" : "Open GlowCare AI Assistant"}
        className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 text-white px-4 py-3.5 shadow-[0_12px_32px_rgba(236,72,153,0.38)] hover:shadow-[0_16px_38px_rgba(56,189,248,0.42)] hover:scale-105 transition-all duration-300"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <>
            <MessageCircleHeart className="w-5 h-5" />
            <span className="hidden sm:inline text-xs font-extrabold tracking-wide pr-0.5">
              GlowCare AI
            </span>
          </>
        )}
      </button>
    </div>
  );
}
