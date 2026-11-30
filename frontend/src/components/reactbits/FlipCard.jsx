import React, { useState } from "react";
import {
  FaBrain,
  FaChartLine,
  FaHeartbeat,
  FaBaby,
  FaUserMd,
  FaLightbulb,
  FaSyncAlt,
  FaArrowRight,
  FaShieldAlt,
} from "react-icons/fa";

export const FLIP_CARDS_DATA = [
  {
    id: "risk-prediction",
    title: "Pregnancy Risk Prediction",
    tag: "99.82% Accuracy",
    icon: <FaBrain className="text-2xl text-pink-500" />,
    gradient: "from-pink-500 via-rose-500 to-purple-600",
    bgAccent: "bg-pink-50",
    frontImage: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    frontSubtitle: "Early Risk Stratification",
    backTitle: "Predictive Care Engine",
    backDescription:
      "Evaluates 24 clinical parameters including BP, glucose, fetal heart rate, and gestational symptoms to categorize risk into Low, Medium, and High bands.",
    stats: [
      { label: "Algorithms", value: "XGBoost" },
      { label: "Input Features", value: "24 Clinical" },
      { label: "Confidence", value: "Explainable" },
    ],
  },
  {
    id: "ml-analysis",
    title: "Machine Learning Analysis",
    tag: "Pattern Detection",
    icon: <FaChartLine className="text-2xl text-purple-500" />,
    gradient: "from-purple-500 via-indigo-500 to-sky-500",
    bgAccent: "bg-purple-50",
    frontImage: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
    frontSubtitle: "Multi-Feature Gradient Boosting",
    backTitle: "Smart Biomarker Mining",
    backDescription:
      "Trained on expanded UCI maternal datasets to uncover silent micro-trends in blood pressure and glucose before complications become acute emergencies.",
    stats: [
      { label: "Model Trees", value: "300 Boosted" },
      { label: "Execution", value: "< 25ms" },
      { label: "Triage Alert", value: "Automated" },
    ],
  },
  {
    id: "maternal-tracking",
    title: "Maternal Health Tracking",
    tag: "Continuous Vitals",
    icon: <FaHeartbeat className="text-2xl text-rose-500" />,
    gradient: "from-rose-500 via-pink-500 to-amber-500",
    bgAccent: "bg-rose-50",
    frontImage: "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=600&q=80",
    frontSubtitle: "Holistic Health Monitoring",
    backTitle: "Daily Physiological Log",
    backDescription:
      "Tracks real-time body temperature, BMI trajectory, resting pulse, and gestational week progressions with interactive visual wellness charts.",
    stats: [
      { label: "Sync Mode", value: "Daily / Weekly" },
      { label: "Safe Bands", value: "ACOG Guided" },
      { label: "Reminders", value: "Push / SMS" },
    ],
  },
  {
    id: "fetal-monitoring",
    title: "Fetal Health Monitoring",
    tag: "Baby Development",
    icon: <FaBaby className="text-2xl text-sky-500" />,
    gradient: "from-sky-400 via-cyan-500 to-blue-600",
    bgAccent: "bg-sky-50",
    frontImage: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
    frontSubtitle: "Heartbeat & Kick Analysis",
    backTitle: "Fetal Wellness Analytics",
    backDescription:
      "Monitors fetal heart rate (110–160 bpm safe threshold), cervical length assessments, baby weight estimates, and active kick counters.",
    stats: [
      { label: "Heart Baseline", value: "110-160 bpm" },
      { label: "Kick Counter", value: "Automated" },
      { label: "Cervix Alert", value: "< 2.5cm Guard" },
    ],
  },
  {
    id: "doctor-support",
    title: "Doctor Support",
    tag: "100% Verified MDs",
    icon: <FaUserMd className="text-2xl text-teal-500" />,
    gradient: "from-teal-400 via-emerald-500 to-cyan-600",
    bgAccent: "bg-teal-50",
    frontImage: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    frontSubtitle: "Telehealth & Clinic Booking",
    backTitle: "Verified Practitioner Network",
    backDescription:
      "Doctors are onboarded strictly after our 5-stage AI + Deep Learning OCR certificate verification and hospital admin validation. Zero fake profiles.",
    stats: [
      { label: "Verification", value: "5-Stage DL OCR" },
      { label: "Tele-Consult", value: "HD Video / Audio" },
      { label: "Prescriptions", value: "Digitally Signed" },
    ],
  },
  {
    id: "health-insights",
    title: "Health Insights",
    tag: "Personalized Advice",
    icon: <FaLightbulb className="text-2xl text-amber-500" />,
    gradient: "from-amber-400 via-orange-500 to-rose-500",
    bgAccent: "bg-amber-50",
    frontImage: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80",
    frontSubtitle: "Trimester-Specific Guidance",
    backTitle: "Clinical Nutrition & Wellness",
    backDescription:
      "Curated clinical suggestions for gestational diet, hydration formulas, safe prenatal yoga, warning sign education, and emergency hospital protocols.",
    stats: [
      { label: "Trimester 1-3", value: "Tailored" },
      { label: "Diet Plans", value: "OBG Approved" },
      { label: "Emergency SOS", value: "One-Click" },
    ],
  },
];

export default function FlipCardsSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20 relative z-10">
      {/* Section Header */}
      <div className="text-center mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-purple-200/60 shadow-sm mb-3">
          <FaSyncAlt className="text-xs text-purple-600 animate-spin" style={{ animationDuration: "8s" }} />
          <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
            Interactive 3D Cards
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-800">
          Smart Pregnancy Care{" "}
          <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-sky-400 bg-clip-text text-transparent">
            Exploration
          </span>
        </h2>
        <p className="mt-3 text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
          Hover or tap on any 3D card below to flip and inspect its clinical ML architecture and features.
        </p>
      </div>

      {/* Grid of 3D Flip Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {FLIP_CARDS_DATA.map((card) => (
          <SingleFlipCard key={card.id} card={card} />
        ))}
      </div>
    </section>
  );
}

function SingleFlipCard({ card }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="group h-[380px] w-full perspective-1000 cursor-pointer"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className={`relative w-full h-full transition-transform duration-700 preserve-3d rounded-3xl shadow-xl ${
          isFlipped ? "rotate-y-180" : ""
        }`}
      >
        {/* FRONT SIDE */}
        <div className="absolute inset-0 w-full h-full backface-hidden rounded-3xl overflow-hidden bg-white/80 backdrop-blur-xl border border-white/80 p-5 flex flex-col justify-between shadow-lg">
          {/* Top Tag & Flip Indicator */}
          <div className="flex items-center justify-between z-10">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold text-white bg-gradient-to-r from-pink-500 to-purple-600 shadow-sm">
              {card.tag}
            </span>
            <div className="w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-gray-400 group-hover:text-pink-500 shadow-sm transition">
              <FaSyncAlt className="text-xs group-hover:rotate-180 transition-transform duration-500" />
            </div>
          </div>

          {/* Center Image / Visual */}
          <div className="relative my-3 flex-1 rounded-2xl overflow-hidden group-hover:scale-[1.02] transition-transform duration-500">
            <img
              src={card.frontImage}
              alt={card.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-3 left-3 right-3 text-white">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-1.5">
                {card.icon}
              </div>
              <p className="text-xs font-medium text-pink-200">{card.frontSubtitle}</p>
            </div>
          </div>

          {/* Bottom Title & Action */}
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-base font-extrabold text-gray-800 line-clamp-1">{card.title}</h3>
            <span className="text-xs font-bold text-pink-500 flex items-center gap-1">
              Flip <FaArrowRight className="text-[10px]" />
            </span>
          </div>
        </div>

        {/* BACK SIDE – Soft Pastel Glassmorphism (Replaced dark styling) */}
        <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl overflow-hidden bg-gradient-to-br from-pink-50/95 via-purple-50/95 to-sky-50/95 text-slate-800 p-6 flex flex-col justify-between backdrop-blur-3xl border-2 border-pink-200/80 shadow-2xl">
          <div>
            <div className="flex items-center justify-between border-b border-pink-200/50 pb-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600">
                  {card.icon}
                </div>
                <h4 className="text-sm font-extrabold text-slate-800">{card.backTitle}</h4>
              </div>
              <span className="text-[10px] uppercase font-black tracking-wider text-pink-600 bg-pink-100/70 px-2 py-0.5 rounded-full border border-pink-200">
                AI Insight
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">{card.backDescription}</p>
          </div>

          {/* Stats Badges – Soft Pastel Glass */}
          <div className="grid grid-cols-3 gap-2 my-2 py-3 border-y border-pink-200/50">
            {card.stats.map((s, idx) => (
              <div key={idx} className="text-center bg-white/85 rounded-xl p-2 border border-pink-100 shadow-xs">
                <p className="text-[9px] uppercase tracking-wider text-pink-600 font-bold">
                  {s.label}
                </p>
                <p className="text-xs font-black text-slate-800 mt-0.5">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Footer note */}
          <div className="flex items-center justify-between text-[11px] text-slate-600 font-medium">
            <span className="flex items-center gap-1 font-bold text-pink-600">
              <FaShieldAlt className="text-pink-500" /> GlowCare Standard
            </span>
            <span className="text-[10px] text-slate-400">Tap to flip back</span>
          </div>
        </div>
      </div>
    </div>
  );
}
