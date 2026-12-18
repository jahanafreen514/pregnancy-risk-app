import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaUserMd,
  FaIdCard,
  FaHospital,
  FaShieldAlt,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaCloudUploadAlt,
} from "react-icons/fa";

import bg from "../../assets/images/bg.png";
import doctorCutout from "../../assets/images/doctor-cutout.png";
import CountryCodeSelector from "../../components/CountryCodeSelector";
import { apiUrl } from "../../config/runtime";

const DoctorRegister = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    countryCode: "+91",
    phone: "",
    hospital: "",
    address: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    latitude: "",
    longitude: "",
    specialization: "",
    licenseNumber: "",
    experience: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [licenseImage, setLicenseImage] = useState(null);
  const [hospitalIdImage, setHospitalIdImage] = useState(null);

  const hospitals = [
    "Apollo Hospitals",
    "Fortis Healthcare",
    "Max Healthcare",
    "Medanta - The Medicity",
    "AIIMS",
    "Sir Ganga Ram Hospital",
    "Kokilaben Dhirubhai Ambani Hospital",
    "Narayana Health",
    "Manipal Hospitals",
    "Columbia Asia Hospital",
    "KIMS Hospital",
    "Yashoda Hospitals",
    "Gleneagles Global Hospitals",
    "Artemis Hospital",
    "BLK Super Speciality Hospital",
    "Cloudnine Hospital",
    "Fernandez Hospital",
    "Motherhood Hospital",
    "Sahyadri Hospitals",
    "Apollo Cradle",
    "Others",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    if (error) {
      setError("");
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    if (type === "license") {
      setLicenseImage(file);
    }
    if (type === "hospital") {
      setHospitalIdImage(file);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Location is not supported by this browser. Please enter the address manually.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setFormData((current) => ({ ...current, latitude: String(coords.latitude), longitude: String(coords.longitude) }));
        setError("");
      },
      () => setError("Location permission was not granted. You can still enter the hospital address manually."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (!licenseImage || !hospitalIdImage) {
      setError("Please upload license and hospital ID proof");
      return;
    }


    try {

      // ==========================
      // STEP 1: CREATE DOCTOR USER
      // ==========================

      const registerResponse = await fetch(
        apiUrl("/auth/register"),
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({

            name: formData.fullName,

            email: formData.email,

            password: formData.password,

            role: "doctor",

            countryCode: formData.countryCode,

            phone: formData.phone,

          }),
        }
      );


      const registerData = await registerResponse.json();


      if (!registerResponse.ok) {

        throw new Error(
          registerData.detail ||
          "Doctor registration failed"
        );

      }



      const token = registerData.access_token;



      localStorage.setItem(
        "token",
        token
      );



      // ==========================
      // STEP 2: UPDATE DOCTOR PROFILE
      // ==========================


      const profileResponse = await fetch(

        apiUrl("/doctors/me/profile"),

        {

          method: "PUT",

          headers: {

            "Content-Type": "application/json",

            Authorization:
              `Bearer ${token}`

          },


          body: JSON.stringify({

            specialization:
              formData.specialization,


            license_number:
              formData.licenseNumber,


            hospital:
              formData.hospital,
            address: formData.address,
            area: formData.area,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
            country: formData.country,
            latitude: formData.latitude ? Number(formData.latitude) : null,
            longitude: formData.longitude ? Number(formData.longitude) : null

          })

        }

      );



      if (!profileResponse.ok) {

        throw new Error(
          "Profile update failed"
        );

      }




      // ==========================
      // STEP 3: UPLOAD DOCUMENTS
      // ==========================


      const formDataUpload = new FormData();


      formDataUpload.append(
        "license_image",
        licenseImage
      );


      formDataUpload.append(
        "hospital_id_image",
        hospitalIdImage
      );



      const uploadResponse = await fetch(

        apiUrl("/doctors/me/verification"),

        {

          method: "POST",

          headers: {

            Authorization:
              `Bearer ${token}`

          },

          body: formDataUpload

        }

      );



      const uploadData =
        await uploadResponse.json();



      if (!uploadResponse.ok) {

        throw new Error(
          uploadData.detail ||
          "Document upload failed"
        );

      }




      setSuccess(true);



      setTimeout(() => {

        navigate("/doctor-login");

      }, 1500);



    }

    catch (error) {

      console.log(error);

      setError(
        error.message
      );

    }

  };
  return (
    <div
      className="relative min-h-screen overflow-y-auto bg-cover bg-center flex items-center justify-center px-4 py-8"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <div className="absolute inset-0 bg-white/70 backdrop-blur-sm"></div>

      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-pink-300 blur-[140px] opacity-20"></div>

      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-sky-300 blur-[150px] opacity-20"></div>

      <div className="relative z-10 w-full max-w-7xl">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT PANEL - Doctor Cutout with Enhanced 3D Shapes */}
          <div className="hidden lg:flex lg:col-span-5 flex-col items-center justify-center relative select-none">
            {/* Top Brand Link */}
            <div className="self-start mb-2">
              <Link
                to="/starting"
                className="group inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/80 backdrop-blur-xl border border-white/90 shadow-md hover:bg-white transition-all text-xs sm:text-sm font-bold text-slate-700 hover:text-emerald-700"
              >
                <span className="text-sm font-bold group-hover:-translate-x-1 transition-transform">
                  ←
                </span>
                <span>Role Selection</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span className="text-emerald-700 font-extrabold">Doctor Portal</span>
              </Link>
            </div>

            {/* Glowing Ambient Halo Behind Cutout & Floating 3D Shapes */}
            <div className="relative w-full flex items-center justify-center py-6">
              {/* Grand Ambient Glow */}
              <div className="absolute w-[440px] h-[440px] rounded-full bg-gradient-to-tr from-emerald-300/40 via-teal-300/35 to-sky-400/40 blur-3xl pointer-events-none animate-pulse"></div>

              {/* Floating 3D Pastel Glass Sphere (Top Left) */}
              <div className="absolute -top-2 left-4 z-20 w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-400/50 via-white/80 to-sky-300/40 backdrop-blur-2xl border-2 border-white/90 shadow-2xl shadow-emerald-200/50 flex items-center justify-center animate-float pointer-events-none">
                <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-xs">
                  <FaUserMd className="text-emerald-600 text-sm animate-pulse" />
                </div>
              </div>

              {/* Floating 3D Glass Badge (Bottom Right) */}
              <div
                className="absolute -bottom-2 right-2 z-20 bg-white/90 backdrop-blur-2xl border-2 border-white/90 rounded-2xl px-4 py-2.5 shadow-2xl shadow-emerald-200/60 flex items-center gap-2.5 animate-float pointer-events-none"
                style={{ animationDelay: "1.5s" }}
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-sm">
                  <FaShieldAlt className="text-xs" />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-slate-800">License OCR Engine</p>
                  <p className="text-[10px] font-bold text-emerald-600">Automated Intake</p>
                </div>
              </div>

              {/* Floating 3D Glass Pill (Top Right) */}
              <div
                className="absolute top-8 -right-2 z-20 bg-white/85 backdrop-blur-2xl border-2 border-white/90 rounded-full px-3.5 py-1.5 shadow-lg shadow-emerald-200/50 flex items-center gap-1.5 animate-float pointer-events-none"
                style={{ animationDelay: "2.2s" }}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[11px] font-extrabold text-slate-700">Practitioner Network</span>
              </div>

              <img
                src={doctorCutout}
                alt="Doctor Healthcare Specialist"
                className="relative z-10 max-h-[540px] w-auto object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500 animate-float"
              />
            </div>

            {/* Caption Badge */}
            <div className="mt-2 text-center bg-white/70 backdrop-blur-2xl border border-white/90 rounded-2xl px-7 py-3.5 shadow-md">
              <h3 className="text-base sm:text-lg font-black text-slate-800">
                Join the GlowCare Clinical Network
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Multi-stage OCR credential verification & verified doctor credentials
              </p>
            </div>
          </div>

          {/* RIGHT REGISTER CARD - 7 columns */}
          <div className="lg:col-span-7 flex">
            <div className="relative w-full max-w-2xl">
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-emerald-300 via-teal-200 to-sky-300 blur-2xl opacity-60 animate-pulse"></div>

              <div className="relative bg-white/85 backdrop-blur-3xl rounded-[32px] shadow-2xl border-2 border-white/90 p-6 sm:p-8 h-full">
                <div className="flex justify-center mb-3">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-sky-400 flex items-center justify-center shadow-lg">
                    <FaUserMd className="text-white text-2xl" />
                  </div>
                </div>

                <h2 className="text-2xl font-extrabold text-center bg-gradient-to-r from-pink-500 to-sky-500 bg-clip-text text-transparent">
                  Doctor Registration
                </h2>

                <p className="text-center text-gray-500 text-sm mb-4">
                  Create your professional account
                </p>

                {error && (
                  <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="mb-3 p-3 rounded-xl bg-green-50 border border-green-200 text-green-600 text-sm">
                    Registration successful! Redirecting...
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Full Name *
                      </label>
                      <div className="relative mt-1">
                        <FaUser className="absolute left-3 top-3 text-gray-400 text-sm" />
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="Dr. John Doe"
                          required
                          className="w-full rounded-xl border border-pink-100 bg-white pl-9 py-2.5 text-sm outline-none focus:ring-4 focus:ring-pink-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Email *
                      </label>
                      <div className="relative mt-1">
                        <FaEnvelope className="absolute left-3 top-3 text-gray-400 text-sm" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="doctor@email.com"
                          required
                          className="w-full rounded-xl border border-pink-100 bg-white pl-9 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Phone *
                      </label>
                      <div className="flex gap-2 mt-1">
                        <div className="w-24">
                          <CountryCodeSelector
                            value={formData.countryCode}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                countryCode: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="relative flex-1">
                          <FaPhone className="absolute left-3 top-3 text-gray-400 text-sm" />
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Phone"
                            required
                            className="w-full rounded-xl border border-pink-100 bg-white pl-9 py-2.5 text-sm outline-none focus:ring-4 focus:ring-pink-100"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Hospital *
                      </label>
                      <div className="relative mt-1">
                        <FaHospital className="absolute left-3 top-3 text-gray-400 text-sm" />
                        <select
                          name="hospital"
                          value={formData.hospital}
                          onChange={handleChange}
                          required
                          className="w-full rounded-xl border border-pink-100 bg-white pl-9 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100"
                        >
                          <option value="">Select Hospital</option>
                          {hospitals.map((hospital, index) => (
                            <option key={index} value={hospital}>
                              {hospital}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div><p className="text-sm font-semibold text-gray-700">Hospital location</p><p className="text-xs text-gray-500">Enter the address manually, or save only coordinates with your permission.</p></div>
                      <button type="button" onClick={useCurrentLocation} className="rounded-lg bg-gradient-to-r from-pink-500 to-sky-400 px-3 py-2 text-xs font-semibold text-white">Use Current Location</button>
                    </div>
                    <input name="address" value={formData.address} onChange={handleChange} placeholder="Building / street address" required className="mb-3 w-full rounded-xl border border-pink-100 bg-white px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100" />
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                      <input name="area" value={formData.area} onChange={handleChange} placeholder="Area / locality" className="rounded-xl border border-pink-100 bg-white px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100" />
                      <input name="city" value={formData.city} onChange={handleChange} placeholder="City" required className="rounded-xl border border-pink-100 bg-white px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100" />
                      <input name="state" value={formData.state} onChange={handleChange} placeholder="State" required className="rounded-xl border border-pink-100 bg-white px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100" />
                      <input name="pincode" value={formData.pincode} onChange={handleChange} placeholder="Pincode" required className="rounded-xl border border-pink-100 bg-white px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100" />
                      <input name="country" value={formData.country} onChange={handleChange} placeholder="Country" required className="rounded-xl border border-pink-100 bg-white px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100" />
                      <p className="self-center text-xs text-sky-700">{formData.latitude ? `GPS saved: ${Number(formData.latitude).toFixed(5)}, ${Number(formData.longitude).toFixed(5)}` : "GPS is optional"}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700">
                      Medical License Number *
                    </label>
                    <div className="relative mt-1">
                      <FaIdCard className="absolute left-3 top-3 text-gray-400 text-sm" />
                      <input
                        type="text"
                        name="licenseNumber"
                        value={formData.licenseNumber}
                        onChange={handleChange}
                        placeholder="License number"
                        required
                        className="w-full rounded-xl border border-pink-100 bg-white pl-9 py-2.5 text-sm outline-none focus:ring-4 focus:ring-pink-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Specialization *
                      </label>
                      <select
                        name="specialization"
                        value={formData.specialization}
                        onChange={handleChange}
                        required
                        className="w-full mt-1 rounded-xl border border-pink-100 bg-white py-2.5 px-3 text-sm outline-none focus:ring-4 focus:ring-sky-100"
                      >
                        <option value="">Select Specialization</option>
                        <option value="Gynecologist">Gynecologist</option>
                        <option value="Obstetrician">Obstetrician</option>
                        <option value="Maternal-Fetal Medicine">
                          Maternal-Fetal Medicine
                        </option>
                        <option value="Family Medicine">Family Medicine</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Experience *
                      </label>
                      <input
                        type="number"
                        name="experience"
                        value={formData.experience}
                        onChange={handleChange}
                        placeholder="Years"
                        required
                        className="w-full mt-1 rounded-xl border border-pink-100 bg-white px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-sky-100"
                      />
                    </div>
                  </div>

                  {/* UPLOAD BOXES */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Medical License Proof *
                      </label>
                      <label className="mt-1 h-24 border-2 border-dashed border-pink-200 rounded-2xl bg-pink-50/40 flex flex-col items-center justify-center cursor-pointer hover:bg-pink-100/50 transition">
                        <FaCloudUploadAlt className="text-pink-500 text-2xl" />
                        <span className="text-xs text-gray-500 mt-1">
                          Upload License
                        </span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          required
                          hidden
                          onChange={(e) => handleFileChange(e, "license")}
                        />
                      </label>
                      {licenseImage && (
                        <p className="text-[11px] text-green-600 mt-1 truncate">
                          ✓ {licenseImage.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Hospital ID Proof *
                      </label>
                      <label className="mt-1 h-24 border-2 border-dashed border-sky-200 rounded-2xl bg-sky-50/40 flex flex-col items-center justify-center cursor-pointer hover:bg-sky-100/50 transition">
                        <FaCloudUploadAlt className="text-sky-500 text-2xl" />
                        <span className="text-xs text-gray-500 mt-1">
                          Upload Hospital ID
                        </span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          required
                          hidden
                          onChange={(e) => handleFileChange(e, "hospital")}
                        />
                      </label>
                      {hospitalIdImage && (
                        <p className="text-[11px] text-green-600 mt-1 truncate">
                          ✓ {hospitalIdImage.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Password *
                      </label>
                      <div className="relative mt-1">
                        <FaLock className="absolute left-3 top-3 text-gray-400" />
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          placeholder="Password"
                          className="w-full rounded-xl border border-pink-100 bg-white pl-9 pr-9 py-2.5 text-sm outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-gray-400"
                        >
                          {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-700">
                        Confirm Password *
                      </label>
                      <div className="relative mt-1">
                        <FaLock className="absolute left-3 top-3 text-gray-400" />
                        <input
                          type={showConfirm ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                          placeholder="Confirm"
                          className="w-full rounded-xl border border-pink-100 bg-white pl-9 pr-9 py-2.5 text-sm outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm(!showConfirm)}
                          className="absolute right-3 top-3 text-gray-400"
                        >
                          {showConfirm ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-400 to-sky-400 text-white font-bold shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2"
                  >
                    Create Doctor Account
                    <FaArrowRight />
                  </button>
                </form>

                <div className="text-center mt-4 text-sm text-gray-600">
                  Already have account?
                  <Link to="/doctor-login" className="ml-1 font-bold text-pink-500">
                    Login
                  </Link>
                </div>

                <div className="mt-3 text-center text-xs text-gray-400 flex justify-center gap-1 items-center">
                  <FaShieldAlt className="text-pink-400" />
                  Authorized medical professionals only
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorRegister;
