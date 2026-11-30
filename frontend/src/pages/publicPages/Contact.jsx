import React, { useState } from "react";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaUser,
  FaPaperPlane,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaWhatsapp,
  FaTwitter,
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaSpinner,
  FaHeadset,
  FaMailBulk,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import { apiUrl } from "../../config/runtime";

// React Bits
import GradientText from "../../components/reactbits/GradientText";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: "",
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Name is required";
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Please enter a valid email";
    }
    if (!formData.subject.trim()) errors.subject = "Subject is required";
    if (!formData.message.trim()) errors.message = "Message is required";
    if (formData.message.length < 10) errors.message = "Message must be at least 10 characters";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch(apiUrl("/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          typeof data.detail === "string" ? data.detail : "Unable to send your message."
        );
      setSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (requestError) {
      setError(requestError.message || "Unable to send your message. Please try again.");
    } finally {
      setIsLoading(false);
    }

    // Auto-hide success after 5 seconds
    setTimeout(() => {
      setSuccess(false);
    }, 5000);
  };

  const contactInfo = [
    {
      icon: <FaEnvelope />,
      title: "Email Us",
      info: "support@glowcare.com",
      subInfo: "We'll respond within 24 hours",
    },
    {
      icon: <FaPhone />,
      title: "Call Us",
      info: "+91 98765 43210",
      subInfo: "Mon-Fri, 9 AM - 6 PM IST",
    },
    {
      icon: <FaMapMarkerAlt />,
      title: "Visit Us",
      info: "123 Health Tower, MG Road",
      subInfo: "Mumbai, India 400001",
    },
    {
      icon: <FaClock />,
      title: "Working Hours",
      info: "24/7 Support",
      subInfo: "Emergency assistance available",
    },
  ];

  const socialLinks = [
    { icon: <FaWhatsapp />, name: "WhatsApp", color: "from-green-400 to-green-600", link: "#" },
    { icon: <FaTwitter />, name: "Twitter", color: "from-sky-400 to-blue-500", link: "#" },
    { icon: <FaFacebook />, name: "Facebook", color: "from-blue-600 to-indigo-600", link: "#" },
    { icon: <FaInstagram />, name: "Instagram", color: "from-pink-500 to-purple-600", link: "#" },
    { icon: <FaLinkedin />, name: "LinkedIn", color: "from-blue-500 to-sky-600", link: "#" },
  ];

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-white/50 backdrop-blur-[3px]"></div>

      {/* Floating Animated Gradient Blobs */}
      <div className="pointer-events-none absolute top-10 left-6 w-96 h-96 rounded-full bg-pink-400/25 blur-[140px] animate-pulse"></div>
      <div
        className="pointer-events-none absolute bottom-10 right-6 w-[550px] h-[550px] rounded-full bg-sky-400/25 blur-[150px] animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-purple-400/20 blur-[130px] animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>

      <div className="relative z-10 w-full max-w-[96%] xl:max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-16">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-pink-400 blur-2xl opacity-60 animate-pulse"></div>
              <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-500 via-purple-500 to-sky-400 flex items-center justify-center shadow-2xl animate-float">
                <FaHeadset className="text-white text-3xl animate-pulse" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-800 tracking-tight">
            Contact{" "}
            <GradientText colors={["#ec4899", "#a855f7", "#38bdf8"]}>
              GlowCare
            </GradientText>
          </h1>
          <p className="text-slate-600 text-lg sm:text-xl mt-3 max-w-2xl mx-auto font-medium">
            We'd love to hear from you. Reach out to our medical & technical support team anytime.
          </p>
        </div>

        {/* Contact Grid – Pure Frosted Glassmorphism */}
        <div className="grid lg:grid-cols-5 gap-7 sm:gap-8">
          {/* Left - Contact Info (2 Cols) */}
          <div className="lg:col-span-2 space-y-5">
            {contactInfo.map((item, index) => (
              <div
                key={index}
                className="bg-white/35 backdrop-blur-3xl rounded-[28px] p-6 border-2 border-white/80 shadow-xl hover:bg-white/55 hover:shadow-pink-200/50 hover:-translate-y-1.5 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-pink-100 to-purple-100 flex items-center justify-center text-pink-500 text-2xl shadow-sm flex-shrink-0 p-3">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-base">{item.title}</h3>
                    <p className="text-slate-700 text-sm font-bold mt-0.5">{item.info}</p>
                    <p className="text-slate-500 text-xs mt-0.5 font-medium">{item.subInfo}</p>
                  </div>
                </div>
              </div>
            ))}

            {/* Social Links Card – Pure Glassmorphism */}
            <div className="bg-white/35 backdrop-blur-3xl rounded-[28px] p-6 border-2 border-white/80 shadow-xl hover:bg-white/50 transition-all duration-300">
              <h3 className="font-extrabold text-slate-800 mb-4 text-xs uppercase tracking-wider">
                Connect With Us
              </h3>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.link}
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${social.color} flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all duration-300 shadow-md`}
                    aria-label={social.name}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Response Banner – Soft Pastel Glassmorphism */}
            <div className="bg-gradient-to-r from-pink-100/90 via-purple-100/90 to-sky-100/90 backdrop-blur-3xl border-2 border-white/90 rounded-[28px] p-5 text-slate-800 shadow-lg hover:scale-[1.01] transition-all duration-300">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white/80 backdrop-blur-md flex items-center justify-center text-pink-500 text-xl shadow-xs">
                  <FaCheckCircle />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm sm:text-base text-slate-800">Quick Response Priority</h4>
                  <p className="text-xs text-slate-600 mt-0.5 font-medium">We typically respond within 24 business hours</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Contact Form (3 Cols) – Pure Frosted Glassmorphism */}
          <div className="lg:col-span-3">
            <div className="bg-white/35 backdrop-blur-3xl rounded-[36px] p-7 sm:p-11 border-2 border-white/80 shadow-2xl hover:bg-white/50 transition-all duration-500">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mb-1 tracking-tight">Send Us a Message</h2>
              <p className="text-slate-600 text-sm mb-7 font-medium">
                Have clinical or technical questions? We are here to support your pregnancy journey.
              </p>

              {/* Success Message */}
              {success && (
                <div className="mb-6 p-4 bg-emerald-50/90 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-700 animate-fadeIn shadow-sm">
                  <FaCheckCircle className="text-xl flex-shrink-0 text-emerald-500" />
                  <div>
                    <span className="font-bold text-sm">Message sent successfully!</span>
                    <p className="text-xs text-emerald-600 mt-0.5">We will get back to you shortly.</p>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-rose-50/90 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-700 animate-fadeIn shadow-sm">
                  <FaTimesCircle className="text-xl flex-shrink-0 text-rose-500" />
                  <span className="font-semibold text-sm">{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative group">
                    <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500 transition-colors" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={`w-full rounded-2xl border ${
                        formErrors.name ? "border-red-400 ring-2 ring-red-100" : "border-white/90"
                      } bg-white/60 backdrop-blur-xl pl-11 pr-4 py-3.5 text-sm outline-none transition-all duration-300 focus:bg-white/90 focus:border-pink-400 focus:ring-4 focus:ring-pink-100/70 hover:bg-white/75`}
                    />
                  </div>
                  {formErrors.name && (
                    <p className="text-rose-500 text-xs mt-1 font-bold">{formErrors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative group">
                    <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500 transition-colors" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email address"
                      className={`w-full rounded-2xl border ${
                        formErrors.email ? "border-red-400 ring-2 ring-red-100" : "border-white/90"
                      } bg-white/60 backdrop-blur-xl pl-11 pr-4 py-3.5 text-sm outline-none transition-all duration-300 focus:bg-white/90 focus:border-pink-400 focus:ring-4 focus:ring-pink-100/70 hover:bg-white/75`}
                    />
                  </div>
                  {formErrors.email && (
                    <p className="text-rose-500 text-xs mt-1 font-bold">{formErrors.email}</p>
                  )}
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Subject *
                  </label>
                  <div className="relative group">
                    <FaMailBulk className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500 transition-colors" />
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="What is this regarding?"
                      className={`w-full rounded-2xl border ${
                        formErrors.subject ? "border-red-400 ring-2 ring-red-100" : "border-white/90"
                      } bg-white/60 backdrop-blur-xl pl-11 pr-4 py-3.5 text-sm outline-none transition-all duration-300 focus:bg-white/90 focus:border-pink-400 focus:ring-4 focus:ring-pink-100/70 hover:bg-white/75`}
                    />
                  </div>
                  {formErrors.subject && (
                    <p className="text-rose-500 text-xs mt-1 font-bold">{formErrors.subject}</p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Message *
                  </label>
                  <div className="relative group">
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Write your message here..."
                      rows="4"
                      className={`w-full rounded-2xl border ${
                        formErrors.message ? "border-red-400 ring-2 ring-red-100" : "border-white/90"
                      } bg-white/60 backdrop-blur-xl px-4 py-3.5 text-sm outline-none transition-all duration-300 focus:bg-white/90 focus:border-pink-400 focus:ring-4 focus:ring-pink-100/70 hover:bg-white/75 resize-none`}
                    />
                  </div>
                  {formErrors.message && (
                    <p className="text-rose-500 text-xs mt-1 font-bold">{formErrors.message}</p>
                  )}
                  <div className="flex justify-end mt-1">
                    <span
                      className={`text-xs font-medium ${
                        formData.message.length >= 10 ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      {formData.message.length}/10+ characters
                    </span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-sky-400 py-4 text-base font-extrabold text-white shadow-xl hover:shadow-pink-400/50 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin text-lg" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <FaPaperPlane />
                    </>
                  )}
                </button>

                {/* Trust Badges */}
                <div className="flex items-center justify-center gap-4 text-xs text-slate-500 mt-4 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <FaCheckCircle className="text-emerald-500" />
                    HIPAA / Secure
                  </span>
                  <span className="w-px h-3 bg-slate-300"></span>
                  <span className="flex items-center gap-1.5">
                    <FaCheckCircle className="text-emerald-500" />
                    256-bit Encrypted
                  </span>
                  <span className="w-px h-3 bg-slate-300"></span>
                  <span className="flex items-center gap-1.5">
                    <FaCheckCircle className="text-emerald-500" />
                    Privacy Protected
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-14 text-center text-sm text-slate-400 border-t border-pink-100/60 pt-6">
          <p>© 2026 GlowCare — Safe Pregnancy, Smart Monitoring 🤰</p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
