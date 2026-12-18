import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Upload,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ClipboardList,
  HelpCircle,
  Trash2,
  Eye,
  Lock,
  Info,
  Copy,
  Check,
  X,
  FileImage,
  History,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react";
import bg from "../../assets/images/bg.png";
import UserSidebar from "../../components/UserSidebar";
import {
  explainMedicalDocument,
  listExplainedDocuments,
  deleteExplainedDocument,
} from "../../services/aiService";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
const ALLOWED_EXTS = [".pdf", ".jpg", ".jpeg", ".png"];
const MAX_SIZE_MB = 10;

const formatBytes = (bytes) => {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

function DocumentExplainer() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const docs = await listExplainedDocuments();
      setHistory(docs);
    } catch {
      // Quietly ignore if offline/unavailable
    } finally {
      setHistoryLoading(false);
    }
  };

  const validateAndSelect = (file) => {
    setError("");
    if (!file) return;

    const lowerName = (file.name || "").toLowerCase();
    const hasValidExt = ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext));
    const hasValidMime = !file.type || ALLOWED_TYPES.includes(file.type.toLowerCase());

    if (!hasValidExt || !hasValidMime) {
      setError("Unsupported file type. Please upload a PDF, JPG, JPEG, or PNG document.");
      return;
    }
    if (file.size === 0) {
      setError("This file appears empty. Please select a valid medical document.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File exceeds the ${MAX_SIZE_MB} MB limit. Please upload a smaller file.`);
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) validateAndSelect(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setError("Please select a PDF, JPG, JPEG, or PNG medical document first.");
      return;
    }
    try {
      setError("");
      setIsAnalyzing(true);
      const explanation = await explainMedicalDocument(selectedFile);
      setResult(explanation);
      await loadHistory();
    } catch (err) {
      setError(err.message || "Unable to analyze this document. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteHistory = async (docId, e) => {
    e.stopPropagation();
    try {
      await deleteExplainedDocument(docId);
      setHistory((prev) => prev.filter((d) => d.id !== docId));
      if (result?.id === docId) setResult(null);
    } catch (err) {
      setError(err.message || "Could not delete this record.");
    }
  };

  const handleCopyQuestions = async () => {
    if (!result?.questions_to_ask_doctor?.length) return;
    const text = result.questions_to_ask_doctor.map((q, i) => `${i + 1}. ${q}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuestions(true);
      setTimeout(() => setCopiedQuestions(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const statusBadge = (status) => {
    if (status === "within_range") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5" /> Within Range
        </span>
      );
    }
    if (status === "above_range") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap">
          <ArrowUpRight className="w-3.5 h-3.5" /> Above Range
        </span>
      );
    }
    if (status === "below_range") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold whitespace-nowrap">
          <ArrowDownRight className="w-3.5 h-3.5" /> Below Range
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold whitespace-nowrap">
        <Minus className="w-3.5 h-3.5" /> Range Not Stated
      </span>
    );
  };

  return (
    <div
      className="relative min-h-screen bg-cover bg-center flex text-slate-700"
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Pastel Frosted Glass Overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100/40 via-purple-50/25 to-sky-100/40 backdrop-blur-[2px]" />
      <div className="absolute top-6 left-10 w-96 h-96 rounded-full bg-pink-300/20 blur-[140px] pointer-events-none animate-pulse" />
      <div
        className="absolute bottom-8 right-10 w-[500px] h-[500px] rounded-full bg-sky-300/20 blur-[150px] pointer-events-none animate-pulse"
        style={{ animationDelay: "2s" }}
      />

      <UserSidebar />

      <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20 lg:pt-6 pb-16 lg:ml-64 min-h-screen space-y-6 max-w-[1600px]">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/70 backdrop-blur-md border border-pink-200/60 shadow-xs mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" />
              <span className="text-xs font-bold text-pink-600">AI Document Explainer</span>
              <span className="text-[11px] text-slate-400">• Private & Encrypted</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              AI Medical Document Explainer
            </h1>
            <p className="text-sm text-slate-600 mt-0.5 font-medium max-w-2xl">
              Upload your prescriptions, lab reports, blood tests, or ultrasound scans to receive a calm, plain-English explanation.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/70 backdrop-blur-md border border-emerald-200/70 text-xs font-bold text-emerald-700 shadow-xs">
            <Lock className="w-4 h-4 text-emerald-600" />
            <span>Private to Your Account</span>
          </div>
        </header>

        {/* Disclaimer Banner */}
        <div className="rounded-2xl bg-amber-50/85 backdrop-blur-xl border border-amber-200/80 px-4 py-3.5 flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-amber-900 leading-relaxed font-medium">
            <span className="font-extrabold">Informational Only:</span> AI explanations help you understand medical terms and printed report ranges in simple English. They are <span className="font-bold">not a medical diagnosis</span> and do not replace advice from your doctor or obstetrician. Missing values or ranges are never guessed.
          </p>
        </div>

        {/* Main Grid: Upload + History Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Upload Panel */}
          <section className="lg:col-span-8 bg-gradient-to-br from-pink-500/10 via-white/60 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-[0_8px_32px_rgba(244,114,182,0.08)] space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 to-sky-400 text-white flex items-center justify-center shadow-md shadow-pink-200/60">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                    Upload Medical Document
                  </h2>
                  <p className="text-xs text-slate-500">
                    Supported formats: PDF, JPG, JPEG, PNG (up to {MAX_SIZE_MB} MB)
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-500 bg-white/75 px-3 py-1 rounded-full border border-white/80">
                OCR + PDF Extraction
              </span>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`relative rounded-3xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-300 ${
                isDragging
                  ? "border-pink-400 bg-pink-50/70 scale-[1.01]"
                  : "border-pink-200/90 bg-white/60 hover:bg-white/80 hover:border-pink-300"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={(e) => validateAndSelect(e.target.files?.[0])}
                className="hidden"
              />
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-pink-100 to-sky-100 flex items-center justify-center text-pink-500 mb-3 shadow-inner">
                <FileText className="w-8 h-8" />
              </div>
              <p className="text-sm sm:text-base font-extrabold text-slate-800">
                Drag & drop your medical document here, or <span className="text-pink-600 underline">browse files</span>
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                Prescriptions • Lab Reports • Blood Tests • Ultrasound Reports • Prenatal Records
              </p>
            </div>

            {/* Selected File Preview */}
            {selectedFile && (
              <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-pink-100 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Document preview"
                      className="w-14 h-14 rounded-xl object-cover border border-pink-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-sky-50 border border-sky-200 text-sky-500 flex items-center justify-center flex-shrink-0">
                      {selectedFile.type.startsWith("image/") ? (
                        <FileImage className="w-6 h-6" />
                      ) : (
                        <FileText className="w-6 h-6" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{selectedFile.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatBytes(selectedFile.size)} • Ready for private AI analysis
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearSelection}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                  aria-label="Remove selected file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {error && (
              <div className="rounded-2xl bg-rose-50/90 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-700 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button & Privacy Note */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <p className="text-xs text-slate-500 flex items-center gap-1.5 max-w-md">
                <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                Raw files are processed in temporary memory and deleted right after extraction. Only you can view your saved summaries.
              </p>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={!selectedFile || isAnalyzing}
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-pink-400 to-sky-400 hover:from-pink-600 hover:to-sky-500 text-white font-extrabold text-sm shadow-lg shadow-pink-200/70 hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Reading & Explaining...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Explain Document</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Private History Panel */}
          <aside className="lg:col-span-4 bg-gradient-to-br from-sky-500/10 via-white/60 to-pink-500/10 backdrop-blur-2xl rounded-3xl p-5 border border-white/70 shadow-[0_8px_32px_rgba(56,189,248,0.08)] space-y-4">
            <div className="flex items-center justify-between border-b border-white/60 pb-3">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-sky-500" />
                Your Saved Explanations
              </h2>
              <span className="text-[11px] font-bold text-slate-500 bg-white/75 px-2.5 py-0.5 rounded-full border border-white/80">
                {history.length}
              </span>
            </div>

            {historyLoading ? (
              <p className="text-xs text-slate-500 py-6 text-center">Loading your records...</p>
            ) : history.length === 0 ? (
              <div className="text-center py-8 px-2">
                <FileText className="w-9 h-9 text-pink-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No documents yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Uploaded reports you explain will appear privately here for easy reference at doctor visits.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {history.map((item) => {
                  const isActive = result?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setResult(item)}
                      className={`group rounded-2xl p-3.5 border cursor-pointer transition-all flex items-start justify-between gap-2 ${
                        isActive
                          ? "bg-white/95 border-pink-300 shadow-md"
                          : "bg-white/65 border-white/80 hover:bg-white/90"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                          {item.filename}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formatDate(item.created_at)}
                        </p>
                        <span
                          className={`inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.readable
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {item.readable ? "Explained" : "Needs Clearer File"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setResult(item);
                          }}
                          title="View explanation"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteHistory(item.id, e)}
                          title="Delete permanently"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </div>

        {/* Unreadable Document Message */}
        {result && !result.readable && (
          <section className="rounded-3xl bg-amber-50/90 backdrop-blur-2xl border border-amber-200 p-6 sm:p-8 shadow-md space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-amber-900">
                  Please Upload a Clearer Version
                </h2>
                <p className="text-xs text-amber-700 font-medium">{result.filename}</p>
              </div>
            </div>
            <p className="text-sm text-amber-900 leading-relaxed">
              {result.unreadable_message ||
                "We could not read enough clear text from this document. Please upload a sharper, well-lit, uncropped PDF, JPG, JPEG, or PNG image."}
            </p>
            <div className="text-xs text-amber-800 bg-white/70 rounded-2xl p-4 border border-amber-200/70 space-y-1">
              <p className="font-bold">Tips for a clearer upload:</p>
              <p>• Place the report flat in bright, even light without glare or shadows.</p>
              <p>• Make sure all text, units, and reference range columns fit inside the frame.</p>
              <p>• When available, upload the original digital PDF downloaded from your lab portal.</p>
            </div>
          </section>
        )}

        {/* Structured 5-Section Explanation */}
        {result && result.readable && (
          <div className="space-y-6">
            {/* Result Header Strip */}
            <div className="rounded-2xl bg-white/75 backdrop-blur-xl border border-white/80 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                <span className="text-sm font-extrabold text-slate-800 truncate">
                  Explanation for: {result.filename}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {typeof result.ocr_confidence === "number" && (
                  <span className="text-xs font-bold text-slate-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
                    Read Quality: {Math.round(result.ocr_confidence)}%
                  </span>
                )}
                <span className="text-xs font-bold text-pink-600 bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
                  {result.source === "local_parser" ? "Structured Clinical Parser" : "AI Explained"}
                </span>
              </div>
            </div>

            {/* 1. Document Summary */}
            <section className="bg-gradient-to-br from-pink-500/10 via-white/70 to-sky-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-sm space-y-3">
              <div className="flex items-center gap-2.5 border-b border-white/70 pb-3">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-sky-400 text-white text-xs font-black flex items-center justify-center">
                  1
                </span>
                <FileText className="w-5 h-5 text-pink-500" />
                <h2 className="text-lg font-extrabold text-slate-900">Document Summary</h2>
              </div>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {result.document_summary || "No summary text was available for this document."}
              </p>

              {result.observations?.length > 0 && (
                <div className="mt-3 rounded-2xl bg-sky-50/75 border border-sky-200/70 p-4 space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" /> Important Observations
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {result.observations.map((obs, i) => (
                      <li key={i}>{obs}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* 2. Important Medical Terms */}
            <section className="bg-gradient-to-br from-purple-500/10 via-white/70 to-pink-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-white/70 pb-3">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-400 text-white text-xs font-black flex items-center justify-center">
                  2
                </span>
                <BookOpen className="w-5 h-5 text-purple-500" />
                <h2 className="text-lg font-extrabold text-slate-900">Important Medical Terms</h2>
              </div>
              {result.important_medical_terms?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {result.important_medical_terms.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-white/80 border border-white/90 p-4 shadow-xs hover:shadow-md transition-all"
                    >
                      <h3 className="text-sm font-extrabold text-pink-600">{item.term}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {item.simple_explanation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No specialized medical glossary terms were detected in the readable text.
                </p>
              )}
            </section>

            {/* 3. Test Results Explanation */}
            <section className="bg-gradient-to-br from-sky-500/10 via-white/70 to-pink-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-white/70 pb-3">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-400 text-white text-xs font-black flex items-center justify-center">
                  3
                </span>
                <ClipboardList className="w-5 h-5 text-sky-500" />
                <h2 className="text-lg font-extrabold text-slate-900">Test Results Explanation</h2>
              </div>

              {result.test_results_explanation?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-pink-100 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        <th className="py-3 pr-4">Test Name</th>
                        <th className="py-3 px-4">Value</th>
                        <th className="py-3 px-4">Unit</th>
                        <th className="py-3 px-4">Stated Ref. Range</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 pl-4">Simple Explanation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/80 text-sm">
                      {result.test_results_explanation.map((row, idx) => (
                        <tr key={idx} className="hover:bg-white/50 transition-colors">
                          <td className="py-3.5 pr-4 font-bold text-slate-800 whitespace-nowrap">
                            {row.test_name}
                          </td>
                          <td className="py-3.5 px-4 font-extrabold text-slate-900 whitespace-nowrap">
                            {row.value}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{row.unit}</td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {row.reference_range}
                          </td>
                          <td className="py-3.5 px-4">{statusBadge(row.status)}</td>
                          <td className="py-3.5 pl-4 text-slate-600 text-xs sm:text-sm min-w-[240px] leading-relaxed">
                            {row.explanation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No structured laboratory test values with units were extracted from this document. If this is a prescription or ultrasound narrative, review the summary and medical terms above.
                </p>
              )}
            </section>

            {/* 4. Values Outside Reference Ranges */}
            <section className="bg-gradient-to-br from-rose-500/10 via-white/75 to-amber-500/10 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 border-b border-white/70 pb-3">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-amber-400 text-white text-xs font-black flex items-center justify-center">
                  4
                </span>
                <AlertTriangle className="w-5 h-5 text-rose-500" />
                <h2 className="text-lg font-extrabold text-slate-900">
                  Values Outside Reference Ranges
                </h2>
              </div>

              {result.values_outside_reference_ranges?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.values_outside_reference_ranges.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-white/85 border border-rose-200/80 p-4 space-y-1.5 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">{item.test_name}</h3>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          {item.direction}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800 font-bold">
                        Reported: {item.value} {item.unit !== "Not specified" ? item.unit : ""}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          (Stated range: {item.reference_range})
                        </span>
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.note}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/70 p-4 flex items-center gap-3 text-sm text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>
                    No values fell outside a reference range printed in this document. Remember, values without printed ranges are never guessed — always review your complete report with your doctor.
                  </span>
                </div>
              )}
            </section>

            {/* 5. Questions to Ask Your Doctor */}
            <section className="bg-gradient-to-br from-pink-500/10 via-white/75 to-sky-500/15 backdrop-blur-2xl rounded-3xl p-6 border border-white/70 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/70 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-sky-400 text-white text-xs font-black flex items-center justify-center">
                    5
                  </span>
                  <HelpCircle className="w-5 h-5 text-sky-500" />
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Questions to Ask Your Doctor
                  </h2>
                </div>
                {result.questions_to_ask_doctor?.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCopyQuestions}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-pink-200/70 text-xs font-bold text-pink-600 transition-all"
                  >
                    {copiedQuestions ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Questions
                      </>
                    )}
                  </button>
                )}
              </div>

              <ul className="space-y-2.5">
                {(result.questions_to_ask_doctor || []).map((q, idx) => (
                  <li
                    key={idx}
                    className="rounded-2xl bg-white/80 border border-white/90 px-4 py-3 text-sm text-slate-700 flex items-start gap-3 shadow-xs"
                  >
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{q}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Bottom Disclaimer */}
            <p className="text-xs text-slate-500 bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/80 text-center leading-relaxed">
              {result.disclaimer}
            </p>
          </div>
        )}

        <footer className="text-center text-sm text-slate-500 border-t border-pink-100/50 pt-6">
          <p>© 2026 GlowCare Healthcare Systems — Intelligent Maternal Monitoring Platform</p>
        </footer>
      </main>
    </div>
  );
}

export default DocumentExplainer;
