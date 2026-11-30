import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveToken } from "../../services/authService";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaUserMd,
} from "react-icons/fa";
import bg from "../../assets/images/bg.png";
import adminCutout from "../../assets/images/admin-cutout.png";
import { apiUrl } from "../../config/runtime";

const API_URL = apiUrl();

const AdminLogin = () => {
const navigate = useNavigate();

const [formData, setFormData] = useState({
email: "",
password: "",
});

const [showPassword, setShowPassword] = useState(false);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState("");
const [success, setSuccess] = useState(false);

const handleChange = (e) => {
const { name, value } = e.target;

setFormData((previousData) => ({
  ...previousData,
  [name]: value,
}));

if (error) {
  setError("");
}


};

const handleSubmit = async (e) => {
e.preventDefault();

setIsLoading(true);
setError("");
setSuccess(false);

try {
  const loginData = new URLSearchParams();

  loginData.append(
    "username",
    formData.email.trim().toLowerCase()
  );

  loginData.append(
    "password",
    formData.password
  );

  const response = await fetch(
    `${API_URL}/auth/admin-login`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },

      body: loginData.toString(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
      "Invalid admin email or password"
    );
  }

  if (!data.access_token) {
    throw new Error(
      "Login token was not received"
    );
  }

  if (
    !data.user ||
    data.user.role !== "admin"
  ) {
    throw new Error(
      "This account does not have admin access"
    );
  }

  const adminUser = {
    ...data.user,
    role: "admin",
  };

  /*
    Save token in all commonly used keys.

    AdminDoctors.jsx currently reads:
    localStorage.getItem("token")

    Some other pages may read:
    access_token
  */

  localStorage.setItem(
    "currentUser",
    JSON.stringify(adminUser)
  );

  localStorage.setItem(
    "user",
    JSON.stringify(adminUser)
  );
   localStorage.setItem("token", data.access_token);
  localStorage.setItem("refresh_token", data.refresh_token);
  saveToken(
  data.access_token,
  data.refresh_token
);
  setSuccess(true);

  setTimeout(() => {
    navigate(
      "/admin-dashboard",
      {
        replace: true,
      }
    );
  }, 700);

} catch (error) {
  console.error(
    "Admin login error:",
    error
  );

  setError(
    error.message ||
    "Unable to login. Please try again."
  );

  setSuccess(false);

} finally {
  setIsLoading(false);
}

};

return (
<div
className="
relative
min-h-screen
overflow-y-auto
bg-cover
bg-center
flex
items-center
justify-center
px-4
sm:px-6
py-8
sm:py-12
"
style={{
backgroundImage: `url(${bg})`,
}}
>
  <div className="
    absolute
    inset-0
    bg-white/70
    backdrop-blur-sm
  " />

  <div className="
    absolute
    top-0
    left-0
    w-96
    h-96
    rounded-full
    bg-pink-300
    blur-[140px]
    opacity-20
    animate-pulse
  " />

  <div
    className="
      absolute
      bottom-0
      right-0
      w-[500px]
      h-[500px]
      rounded-full
      bg-sky-300
      blur-[150px]
      opacity-20
      animate-pulse
    "
    style={{
      animationDelay: "2s",
    }}
  />

  <div
    className="
      absolute
      top-1/2
      left-1/2
      w-80
      h-80
      rounded-full
      bg-pink-200
      blur-[120px]
      opacity-10
      animate-pulse
    "
    style={{
      animationDelay: "1s",
    }}
  />

  <div className="
    relative
    z-10
    w-full
    max-w-6xl
    mx-auto
  ">

    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center min-h-[80vh]">
      {/* LEFT PANEL - Admin Cutout Character (Inspired by Reference Design) */}
      <div className="hidden lg:flex lg:col-span-6 flex-col items-center justify-center relative select-none">
        {/* Top Brand Link */}
        <div className="self-start mb-4">
          <Link
            to="/starting"
            className="group inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/70 backdrop-blur-xl border border-white/80 shadow-md hover:bg-white transition-all text-xs font-bold text-slate-700 hover:text-rose-600"
          >
            <span className="text-sm font-bold group-hover:-translate-x-1 transition-transform">
              ←
            </span>
            <span>Role Selection</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            <span className="text-rose-600 font-extrabold">Admin Portal</span>
          </Link>
        </div>

        {/* Glowing Ambient Halo Behind Cutout */}
        <div className="relative w-full flex items-center justify-center py-4">
          <div className="absolute w-[360px] h-[360px] rounded-full bg-gradient-to-tr from-rose-300/40 via-purple-300/30 to-sky-300/40 blur-3xl pointer-events-none animate-pulse"></div>

          <img
            src={adminCutout}
            alt="System Administrator"
            className="relative z-10 max-h-[500px] w-auto object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500 animate-float"
          />
        </div>

        {/* Caption Badge */}
        <div className="mt-3 text-center bg-white/60 backdrop-blur-xl border border-white/80 rounded-2xl px-6 py-3 shadow-sm">
          <h3 className="text-base font-black text-slate-800">
            Platform Governance & Administration
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Doctor verification triage, compliance management & system analytics
          </p>
        </div>
      </div>

      {/* RIGHT PANEL - Admin Login Card */}
      <div className="lg:col-span-6 flex justify-center items-center">
        <div className="relative w-full max-w-md">
          <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-rose-300 via-pink-200 to-sky-300 blur-2xl opacity-60 animate-pulse"></div>
          <div className="relative bg-white/85 backdrop-blur-3xl rounded-[32px] border-2 border-white/90 shadow-2xl p-6 sm:p-8 hover:shadow-rose-300/30 transition-all duration-500 w-full">

            <div className="
              flex
              justify-center
              mb-3
            ">

              <div className="
                relative
              ">

                <div className="
                  absolute
                  inset-0
                  rounded-full
                  bg-pink-300
                  blur-2xl
                  opacity-60
                  animate-pulse
                " />

                <div className="
                  relative
                  w-16
                  h-16
                  rounded-full
                  bg-gradient-to-br
                  from-pink-500
                  via-pink-400
                  to-sky-400
                  flex
                  items-center
                  justify-center
                  shadow-2xl
                  animate-float
                ">

                  <FaUserMd
                    className="
                      text-white
                      text-2xl
                      animate-pulse
                    "
                  />

                </div>

              </div>

            </div>

            <h2 className="
              text-2xl
              font-extrabold
              text-center
              bg-gradient-to-r
              from-pink-500
              to-sky-500
              bg-clip-text
              text-transparent
            ">
              Admin Login
            </h2>

            <p className="
              text-center
              text-gray-500
              text-sm
              mt-1
              mb-5
            ">
              Sign in to access admin dashboard
            </p>

            {error && (

              <div className="
                mb-3
                p-3
                bg-red-50
                border
                border-red-200
                rounded-2xl
                flex
                items-center
                gap-2.5
                text-red-600
              ">

                <FaTimesCircle
                  className="
                    text-base
                    flex-shrink-0
                  "
                />

                <span className="
                  text-sm
                  font-medium
                ">
                  {error}
                </span>

              </div>

            )}

            {success && (

              <div className="
                mb-3
                p-3
                bg-green-50
                border
                border-green-200
                rounded-2xl
                flex
                items-center
                gap-2.5
                text-green-600
              ">

                <FaCheckCircle
                  className="
                    text-base
                    flex-shrink-0
                  "
                />

                <span className="
                  text-sm
                  font-medium
                ">
                  Login successful! Redirecting...
                </span>

              </div>

            )}

            <form
              onSubmit={handleSubmit}
              className="
                space-y-4
              "
            >

              <div>

                <label className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1.5
                ">
                  Admin Email
                </label>

                <div className="
                  relative
                  group
                ">

                  <FaEnvelope
                    className="
                      absolute
                      left-4
                      top-1/2
                      transform
                      -translate-y-1/2
                      text-gray-400
                      group-focus-within:text-pink-500
                      transition-colors
                    "
                  />

                  <input
                    type="email"
                    name="email"
                    placeholder="admin@glowcare.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    className="
                      w-full
                      rounded-2xl
                      border
                      border-pink-100
                      bg-white/90
                      pl-12
                      pr-4
                      py-3.5
                      text-sm
                      outline-none
                      transition-all
                      duration-300
                      focus:border-sky-300
                      focus:ring-4
                      focus:ring-sky-100
                      hover:shadow-lg
                      disabled:opacity-60
                    "
                  />

                </div>

              </div>

              <div>

                <label className="
                  block
                  text-sm
                  font-medium
                  text-gray-700
                  mb-1.5
                ">
                  Password
                </label>

                <div className="
                  relative
                  group
                ">

                  <FaLock
                    className="
                      absolute
                      left-4
                      top-1/2
                      transform
                      -translate-y-1/2
                      text-gray-400
                      group-focus-within:text-pink-500
                      transition-colors
                    "
                  />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    className="
                      w-full
                      rounded-2xl
                      border
                      border-pink-100
                      bg-white/90
                      pl-12
                      pr-12
                      py-3.5
                      text-sm
                      outline-none
                      transition-all
                      duration-300
                      focus:border-sky-300
                      focus:ring-4
                      focus:ring-sky-100
                      hover:shadow-lg
                      disabled:opacity-60
                    "
                  />

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setShowPassword(
                        !showPassword
                      );
                    }}
                    className="
                      absolute
                      right-4
                      top-1/2
                      transform
                      -translate-y-1/2
                      text-gray-400
                      hover:text-pink-500
                      transition-colors
                    "
                  >

                    {showPassword ? (
                      <FaEyeSlash
                        className="
                          text-lg
                        "
                      />
                    ) : (
                      <FaEye
                        className="
                          text-lg
                        "
                      />
                    )}

                  </button>

                </div>

                <div className="
                  text-right
                ">

                  <Link
                    to="/forgot-password"
                    className="
                      text-sm
                      text-pink-500
                      hover:text-pink-600
                      font-medium
                      transition-colors
                    "
                  >
                    Forgot Password?
                  </Link>

                </div>

              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="
                  w-full
                  rounded-2xl
                  bg-gradient-to-r
                  from-pink-500
                  via-pink-400
                  to-sky-400
                  py-3.5
                  text-base
                  font-bold
                  text-white
                  shadow-lg
                  hover:shadow-pink-300/50
                  hover:scale-[1.02]
                  active:scale-95
                  transition-all
                  duration-300
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                  flex
                  items-center
                  justify-center
                  gap-2
                "
              >

                {isLoading ? (

                  <>

                    <span className="
                      animate-spin
                    ">
                      ⏳
                    </span>

                    Signing In...

                  </>

                ) : (

                  <>

                    Admin Sign In

                    <FaArrowRight />

                  </>

                )}

              </button>

            </form>

            <div className="
              flex
              items-center
              my-4
            ">

              <div className="
                flex-1
                h-px
                bg-gradient-to-r
                from-transparent
                via-gray-200
                to-transparent
              " />

              <span className="
                px-3
                text-gray-400
                font-medium
                text-[10px]
              ">
                Secure Admin Access
              </span>

              <div className="
                flex-1
                h-px
                bg-gradient-to-r
                from-transparent
                via-gray-200
                to-transparent
              " />

            </div>

            <p className="
              text-center
              text-gray-600
              text-sm
            ">

              <Link
                to="/login"
                className="
                  font-bold
                  text-pink-500
                  hover:text-pink-600
                  transition
                  duration-300
                  inline-flex
                  items-center
                  gap-1
                  group
                "
              >

                User Login

                <FaArrowRight
                  className="
                    text-xs
                    group-hover:translate-x-1
                    transition-transform
                  "
                />

              </Link>

            </p>

            <div className="
              mt-3
              flex
              items-center
              justify-center
              gap-1.5
              text-xs
              text-gray-400
            ">

              <FaShieldAlt
                className="
                  text-pink-400
                "
              />

              <span>
                Restricted to authorized admins only
              </span>

            </div>

          </div>

        </div>

      </div>

    </div>

  </div>

  <style>
    {`

      @keyframes float {

        0%,
        100% {
          transform:
            translateY(0px);
        }

        50% {
          transform:
            translateY(-10px);
        }

      }

      .animate-float {

        animation:
          float
          3s
          ease-in-out
          infinite;

      }

    `}
  </style>

</div>

);
};

export default AdminLogin;
