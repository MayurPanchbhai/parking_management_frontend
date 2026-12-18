/** @format */

import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 text-center text-white">
      {/* Decorative Background Glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

      {/* Main Content */}
      <div className="relative z-10 max-w-lg">
        {/* Gradient 404 Text */}
        <h1 className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400 bg-clip-text text-8xl font-extrabold tracking-tight text-transparent sm:text-9xl">
          404
        </h1>

        {/* Status Pill */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3.5 py-1 text-xs font-medium text-indigo-300 backdrop-blur-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />
          Page Not Found
        </div>

        {/* Heading & Description */}
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
          Looks like you've drifted into deep space
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-400">
          The page you're looking for doesn't exist, was moved, or the link
          might be broken.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => navigate(-1)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-6 py-3 text-sm font-semibold text-slate-200 transition-all duration-200 hover:border-slate-500 hover:bg-slate-800 active:scale-95 sm:w-auto">
            ← Go Back
          </button>

          <button
            onClick={() => navigate("/")}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-400 hover:to-cyan-400 hover:shadow-indigo-500/40 active:scale-95 sm:w-auto">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
