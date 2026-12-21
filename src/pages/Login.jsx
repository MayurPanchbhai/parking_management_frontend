/** @format */

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth.api";
import { useAuth } from "../context/AuthContext";

const INITIAL_DATA = {
  contactNumber: "",
  password: "",
};

export function Login({ onLoginSuccess }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [formdata, setFormdata] = useState(() => ({
    ...INITIAL_DATA,
    contactNumber: location.state?.contactNumber || "",
  }));

  useEffect(() => {
    if (location.state?.contactNumber) {
      setFormdata((prev) => ({
        ...prev,
        contactNumber: prev.contactNumber || location.state.contactNumber,
      }));
    }
  }, [location.state?.contactNumber]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormdata((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      contactNumber: formdata.contactNumber.trim(),
      password: formdata.password,
    };

    try {
      const data = await loginUser(payload);

      // AuthContext.login() writes token & user to localStorage and updates state
      login(data);

      if (onLoginSuccess) {
        onLoginSuccess(data);
      }

      setFormdata(INITIAL_DATA);
      navigate("/", { replace: true });
    } catch (err) {
      const responseData = err?.response?.data;
      setError(
        responseData?.message ||
          responseData?.error ||
          err?.message ||
          "Invalid contact number or password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Log In
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Sign in to manage your parking slots.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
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
              value={formdata.contactNumber}
              required
              onChange={handleChange}
              placeholder="89764 763781"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-slate-200">
              Password
            </label>
            <div className="flex gap-2">
              <input
                id="password"
                type={passwordVisible ? "text" : "password"}
                name="password"
                value={formdata.password}
                required
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              />
              <button
                type="button"
                onClick={() => setPasswordVisible((prev) => !prev)}
                className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700">
                {passwordVisible ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-400">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-amber-400 hover:text-amber-300">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
