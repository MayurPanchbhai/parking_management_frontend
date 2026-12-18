/** @format */

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../api/auth.api";

const PASSWORD_REGEX = /^(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;

const INITIAL_FORM = {
  name: "",
  contactNumber: "",
  vehicleNumber: "",
  password: "",
  confirmPassword: "",
};

export function Signup({ onSignupSuccess }) {
  const [formdata, setFormdata] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [redirectContact, setRedirectContact] = useState("");

  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(redirectTimerRef.current);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === "vehicleNumber" ? value.toUpperCase() : value;

    setFormdata((prev) => ({
      ...prev,
      [name]: nextValue,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!PASSWORD_REGEX.test(formdata.password)) {
      setError(
        "Password must be at least 8 characters and include a special character.",
      );
      return;
    }

    if (formdata.password !== formdata.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const payload = {
      name: formdata.name.trim(),
      contactNumber: formdata.contactNumber.trim(),
      vehicleNumber: formdata.vehicleNumber.trim(),
      password: formdata.password,
    };

    try {
      const data = await signupUser(payload);
      const createdUser = data.user ?? data;

      setSuccess(
        `${data.message || "User register successfully"} Redirecting to login...`,
      );
      setRedirectContact(createdUser?.contactNumber || "");
      setFormdata(INITIAL_FORM);

      if (onSignupSuccess) {
        onSignupSuccess(createdUser);
      }

      redirectTimerRef.current = setTimeout(() => {
        navigate("/login", {
          state: { contactNumber: createdUser?.contactNumber },
        });
      }, 1500);
    } catch (err) {
      const data = err.response?.data;
      const rawError = data?.error || "";

      if (rawError.includes("E11000") && rawError.includes("vehicleNumber")) {
        setError("This vehicle number is already registered.");
      } else if (
        rawError.includes("E11000") &&
        rawError.includes("contactNumber")
      ) {
        setError("This contact number is already registered.");
      } else {
        setError(
          rawError || data?.message || "Signup failed. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Create Account
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Register your details to book parking slots.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            <span>{success}</span>
            <Link
              to="/login"
              state={{ contactNumber: redirectContact }}
              className="shrink-0 font-semibold underline hover:text-emerald-200">
              Go now
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-sm font-medium text-slate-200">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              name="name"
              required
              value={formdata.name}
              onChange={handleChange}
              placeholder="Enter your name"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="contactNumber"
              className="mb-1.5 block text-sm font-medium text-slate-200">
              Contact Number
            </label>
            <input
              id="contactNumber"
              type="tel"
              name="contactNumber"
              required
              value={formdata.contactNumber}
              onChange={handleChange}
              placeholder="86378 98637"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="vehicleNumber"
              className="mb-1.5 block text-sm font-medium text-slate-200">
              Vehicle Number
            </label>
            <input
              id="vehicleNumber"
              type="text"
              name="vehicleNumber"
              required
              value={formdata.vehicleNumber}
              onChange={handleChange}
              placeholder="MH 31 AB 1234"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm uppercase text-white placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-slate-200">
              Password
            </label>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              required
              value={formdata.password}
              onChange={handleChange}
              placeholder="Min 8 chars + 1 special character"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-sm font-medium text-slate-200">
              Confirm Password
            </label>
            <div className="flex gap-2">
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                required
                value={formdata.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700">
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-amber-400 hover:text-amber-300">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
