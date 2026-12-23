/** @format */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const KEYFRAMES_CSS = `
  @keyframes homeFadeUp {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes homeFloat {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-7px);
    }
  }

  .animate-home-fade {
    animation: homeFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .animate-home-float {
    animation: homeFloat 4.5s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .animate-home-fade,
    .animate-home-float {
      animation: none;
    }
  }
`;

const SAMPLE_SLOTS = [
  { id: "A-01", zone: "Zone A · Covered", status: "Available", vehicle: "—" },
  {
    id: "A-02",
    zone: "Zone A · Covered",
    status: "Occupied",
    vehicle: "MH 31 AB 4920",
  },
  { id: "B-04", zone: "Zone B · EV Ready", status: "Available", vehicle: "—" },
  {
    id: "C-09",
    zone: "Zone C · Open",
    status: "Reserved",
    vehicle: "MH 49 CD 1184",
  },
  { id: "A-06", zone: "Zone A · Covered", status: "Available", vehicle: "—" },
  {
    id: "B-08",
    zone: "Zone B · EV Ready",
    status: "Occupied",
    vehicle: "MH 31 XY 7721",
  },
  { id: "C-03", zone: "Zone C · Open", status: "Available", vehicle: "—" },
  {
    id: "C-12",
    zone: "Zone C · Open",
    status: "Reserved",
    vehicle: "MH 12 PQ 3045",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Authenticate with JWT",
    desc: "Drivers and admins sign in using their contact number and password. A signed JWT is issued and persisted securely for seamless refreshes.",
  },
  {
    step: "02",
    title: "View & Reserve Open Bays",
    desc: "Filter parking zones in real time to locate covered, EV-ready, or open bays without circling the lot or waiting at the gate.",
  },
  {
    step: "03",
    title: "Automated History & Logs",
    desc: "Every check-in, check-out, and admin allotment is recorded in the ParkingHistory ledger for fast billing and audit reviews.",
  },
];

const FEATURES = [
  {
    title: "Role-Based Access Control",
    desc: "Separate dashboards and route guards for standard members and admins, backed by Express JWT verification middleware.",
  },
  {
    title: "Live Zone Filtering",
    desc: "Quickly switch across Zone A, Zone B (EV Ready), and Zone C to monitor availability and spot bottlenecks early.",
  },
  {
    title: "Audit-Ready History",
    desc: "Maintain accurate entry and exit timestamps for every vehicle plate, helping resolve disputes and track peak hours.",
  },
  {
    title: "Instant Session Hydration",
    desc: "AuthContext restores your session on page reload without flashing the login screen or losing your place in the app.",
  },
  {
    title: "Responsive Gate UI",
    desc: "Works smoothly on desktop admin consoles, tablets at security desks, and phones on the go.",
  },
  {
    title: "Modular API Ready",
    desc: "Placeholder metrics and cards are cleanly structured so you can swap in your live Axios endpoints one section at a time.",
  },
];

const PLANS = [
  {
    name: "Standard Driver",
    price: "₹0",
    period: "/month",
    highlight: false,
    points: [
      "View real-time bay availability",
      "Personal check-in & exit history",
      "Secure JWT login & session persistence",
    ],
  },
  {
    name: "Monthly Pass",
    price: "₹1,499",
    period: "/month",
    highlight: true,
    points: [
      "Priority reserved bay in Zone A or B",
      "EV charging bay scheduling",
      "Automated digital receipt logs",
      "Instant WhatsApp / SMS alert ready",
    ],
  },
  {
    name: "Facility Admin",
    price: "Custom",
    period: "",
    highlight: false,
    points: [
      "Full RBAC admin console access",
      "Manual slot allotment & overrides",
      "Exportable ParkingHistory reports",
      "Multi-zone capacity controls",
    ],
  },
];

const FAQS = [
  {
    q: "How does authentication stay active when I refresh the page?",
    a: "AuthContext reads your saved JWT token and user profile from localStorage during initial load and waits until hydration finishes before running route guards.",
  },
  {
    q: "Are frontend route guards enough for admin security?",
    a: "No. React Router guards improve UX by hiding admin screens, while your backend verifyToken and checkUserrole middleware enforce actual authorization on every API call.",
  },
  {
    q: "Can I replace the sample parking slots with live MongoDB data?",
    a: "Yes. Replace the SAMPLE_SLOTS array with a useEffect call using your configured axiosClient so the Authorization: Bearer <token> header attaches automatically.",
  },
  {
    q: "What happens when my JWT expires or returns a 401?",
    a: "The Axios response interceptor clears the stored token and user data and dispatches an unauthorized event so the app redirects you cleanly back to /login.",
  },
];

export function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedZone, setSelectedZone] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);

  const isAdmin = user?.role?.toLowerCase() === "admin";
  const displayName =
    user?.name || user?.fullName || user?.contactNumber || "Driver";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const visibleSlots =
    selectedZone === "All"
      ? SAMPLE_SLOTS
      : SAMPLE_SLOTS.filter((slot) => slot.zone.includes(selectedZone));

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-slate-950 text-slate-100">
      <style>{KEYFRAMES_CSS}</style>

      {/* Ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[55%] -right-40 h-96 w-96 rounded-full bg-amber-400/5 blur-3xl"
      />

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20">
              P
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                ParkFlow
              </p>
              <p className="text-[11px] text-slate-400">
                Slot Allotment &amp; Logs
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-slate-300 md:flex">
            <a href="#slots" className="transition hover:text-amber-400">
              Slots
            </a>
            <a href="#how-it-works" className="transition hover:text-amber-400">
              How It Works
            </a>
            <a href="#features" className="transition hover:text-amber-400">
              Features
            </a>
            <a href="#plans" className="transition hover:text-amber-400">
              Plans
            </a>
            <a href="#faq" className="transition hover:text-amber-400">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300 sm:inline-flex">
              {isAdmin ? "Admin Console" : "Member Access"}
            </span>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-200 sm:text-sm">
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 sm:text-sm">
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-16 px-4 py-10 sm:px-6 sm:py-14">
        {/* 1. Hero */}
        <section className="animate-home-fade grid items-center gap-8 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 shadow-2xl sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Welcome back, {displayName}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Smart parking allotment,{" "}
              <span className="text-amber-400">zero gate chaos.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Manage covered, EV-ready, and open parking zones from one fast
              MERN dashboard. Track active check-ins, inspect history logs, and
              enforce role-based access cleanly across drivers and admins.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#slots"
                className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-amber-400">
                Explore Slot Board
              </a>
              {isAdmin ? (
                <a
                  href="#admin-controls"
                  className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-5 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-amber-500/20">
                  Admin Controls
                </a>
              ) : (
                <a
                  href="#history"
                  className="rounded-xl border border-slate-700 bg-slate-800/70 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800">
                  My Parking History
                </a>
              )}
            </div>
          </div>

          {/* Floating Status Card */}
          <div className="animate-home-float lg:col-span-5">
            <div className="rounded-2xl border border-slate-700/80 bg-slate-950/90 p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Session Snapshot
                </span>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
                  {isAuthenticated ? "JWT Active" : "Guest View"}
                </span>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-400">Account</dt>
                  <dd className="font-medium text-white">{displayName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Role (RBAC)</dt>
                  <dd className="font-mono text-xs uppercase text-amber-300">
                    {user?.role || "guest"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Occupancy</dt>
                  <dd className="font-medium text-white">68% (Draft)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Zones Online</dt>
                  <dd className="font-medium text-white">3 / 3 Operational</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* 2. KPI Metrics */}
        <section
          aria-label="Overview metrics"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Bays", value: "120", note: "3 zones active" },
            { label: "Available Now", value: "38", note: "Includes EV bays" },
            {
              label: "Active Check-ins",
              value: "74",
              note: "Live ledger draft",
            },
            { label: "Avg. Stay", value: "2h 15m", note: "Past 7 days" },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              style={{ animationDelay: `${idx * 70}ms` }}
              className="animate-home-fade rounded-2xl border border-slate-800 bg-slate-900/80 p-5 transition hover:-translate-y-1 hover:border-amber-400/40">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {stat.label}
              </p>
              <p className="mt-2 text-3xl font-bold text-white">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
            </div>
          ))}
        </section>

        {/* 3. Role-specific banner */}
        {isAdmin ? (
          <section
            id="admin-controls"
            className="rounded-2xl border border-amber-400/30 bg-amber-500/5 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-amber-300">
                  Admin Operations Panel
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-300">
                  Hook your slot creation, vehicle exit settlement, and{" "}
                  <code className="rounded bg-slate-900 px-1.5 py-0.5 text-xs text-amber-200">
                    ParkingHistory
                  </code>{" "}
                  endpoints here. Only accounts with the admin role see this
                  section.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 sm:text-sm">
                  + Allot Slot
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 sm:text-sm">
                  Export Logs
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section
            id="history"
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-white">
              Your Parking Activity
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Standard member view—connect your personal check-in and check-out
              history endpoint once ready.
            </p>
          </section>
        )}

        {/* 4. Filterable Slot Board */}
        <section id="slots" className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-white">Parking Slots</h2>
              <p className="text-sm text-slate-400">
                Filterable bay board ready for live API data.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["All", "Zone A", "Zone B", "Zone C"].map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setSelectedZone(zone)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedZone === zone
                      ? "bg-amber-500 text-slate-950"
                      : "border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
                  }`}>
                  {zone}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleSlots.map((slot) => {
              const isAvailable = slot.status === "Available";
              return (
                <article
                  key={slot.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 transition hover:-translate-y-0.5 hover:border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-bold text-white">
                      {slot.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isAvailable
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}>
                      {slot.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{slot.zone}</p>
                  <p className="mt-4 text-xs text-slate-500">
                    Vehicle:{" "}
                    <span className="font-mono text-slate-300">
                      {slot.vehicle}
                    </span>
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. How It Works */}
        <section id="how-it-works" className="space-y-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Workflow
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              How ParkFlow Works
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
              From login to checkout, every step stays synced between React
              Context, Axios interceptors, and your Express/MongoDB backend.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-amber-400/30">
                <span className="font-mono text-2xl font-black text-amber-400">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Features Grid */}
        <section id="features" className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Built for Real Operations
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:-translate-y-1 hover:border-slate-700">
                <div className="mb-3 h-2 w-10 rounded-full bg-amber-500/70" />
                <h3 className="text-base font-semibold text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Pricing / Access Plans */}
        <section id="plans" className="space-y-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Access Tiers
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Plans &amp; Permissions
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
              Placeholder pricing cards you can adjust or remove once your
              billing logic is finalized.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  plan.highlight
                    ? "border-amber-400/50 bg-amber-500/5 shadow-xl shadow-amber-500/5"
                    : "border-slate-800 bg-slate-900/70"
                }`}>
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {plan.name}
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white">
                      {plan.price}
                    </span>
                    <span className="text-xs text-slate-400">
                      {plan.period}
                    </span>
                  </div>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                    {plan.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={isAuthenticated ? "/" : "/signup"}
                  className={`mt-6 block rounded-xl px-4 py-2.5 text-center text-sm font-semibold transition ${
                    plan.highlight
                      ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                      : "border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                  }`}>
                  {isAuthenticated ? "Current Dashboard" : "Get Started"}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 8. FAQ Accordion */}
        <section id="faq" className="mx-auto w-full max-w-3xl space-y-5">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              FAQ
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:bg-slate-800/40">
                    <span>{item.q}</span>
                    <span className="shrink-0 font-mono text-amber-400">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/80 px-5 py-4 text-sm leading-relaxed text-slate-400">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. Bottom CTA */}
        <section className="rounded-3xl border border-amber-400/30 bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to connect live parking data?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
            Swap the sample slots and metrics with your Express API calls, and
            your full RBAC parking dashboard is production-ready.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="#slots"
              className="rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400">
              Back to Slot Board
            </a>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800">
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800">
                Sign In
              </Link>
            )}
          </div>
        </section>
      </main>

      {/* Multi-Column Footer */}
      <footer className="mt-8 border-t border-slate-800/80 bg-slate-950">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-xs font-black text-slate-950">
                P
              </span>
              <span className="text-sm font-bold text-white">ParkFlow</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Modern MERN parking allotment and history management layout. Edit
              text, links, and metrics anytime.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Sections
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <a href="#slots" className="hover:text-amber-400">
                  Slot Board
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-amber-400">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-amber-400">
                  Features
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-amber-400">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-amber-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-amber-400">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-amber-400">
                  Signup
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Status
            </h3>
            <p className="mt-3 text-xs text-slate-400">
              Frontend Auth: Context API + RBAC
            </p>
            <p className="mt-1 text-xs text-emerald-400">
              All UI modules ready
            </p>
          </div>
        </div>

        <div className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
          ParkFlow · Placeholder template ready for customization.
        </div>
      </footer>
    </div>
  );
}
