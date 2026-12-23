/** @format */

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getParking } from "../api/parkingApi";

function CarIcon() {
  return (
    <svg viewBox="0 0 80 42" fill="none" style={{ width: 52, height: 28 }}>
      <rect x="4" y="8" width="72" height="26" rx="10" fill="#1e293b" />
      <path d="M18 12h34l10 6v6l-10 6H18l-6-6v-6l6-6Z" fill="#f8fafc" />
      <rect x="24" y="14" width="16" height="14" rx="3" fill="#334155" />
      <rect x="44" y="15" width="10" height="12" rx="2" fill="#0f172a" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#d97706"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 20, height: 20 }}
      aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" fill="#fef3c7" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function getSlotState(spot) {
  const bookedVal = String(spot?.booked ?? "").toLowerCase();
  if (bookedVal && bookedVal !== "available" && bookedVal !== "free") {
    return "booked";
  }

  const statusVal = String(spot?.status ?? "").toLowerCase();
  if (statusVal === "booked" || statusVal === "occupied") {
    return "booked";
  }

  const lockActive =
    statusVal === "locked" ||
    Boolean(spot?.isLocked) ||
    (Boolean(spot?.lockedBy) &&
      (!spot?.lockExpiresAt || new Date(spot.lockExpiresAt) > new Date()));

  if (lockActive) {
    return "locked";
  }

  if (spot?.bookedBy) {
    return "booked";
  }

  return "available";
}

function getOwnerId(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  return value._id ?? value.id ?? null;
}

export function Dashboard() {
  const { user } = useAuth();
  const currentUserId = user?._id ?? user?.id ?? null;

  const [parkingSpots, setParkingSpots] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadParking() {
      setLoading(true);
      setError("");

      try {
        const data = await getParking();
        if (!active) return;

        const list = Array.isArray(data)
          ? data
          : (data?.slots ?? data?.bookings ?? data?.data ?? []);
        setParkingSpots(list);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load parking data.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadParking();
    return () => {
      active = false;
    };
  }, [user?._id ?? user?.id ?? user]);

  const {
    leftColumn,
    rightColumn,
    freeCount,
    lockedCount,
    bookedCount,
    selectedSpot,
  } = useMemo(() => {
    const mid = Math.ceil(parkingSpots.length / 2);
    const left = parkingSpots.slice(0, mid);
    const right = parkingSpots.slice(mid);

    let free = 0;
    let locked = 0;
    let booked = 0;

    for (const spot of parkingSpots) {
      const state = getSlotState(spot);
      if (state === "available") free += 1;
      else if (state === "locked") locked += 1;
      else booked += 1;
    }

    const selected =
      parkingSpots.find(
        (spot, idx) =>
          (spot?._id ?? spot?.id ?? spot?.slotname ?? idx) === selectedId,
      ) || null;

    return {
      leftColumn: left,
      rightColumn: right,
      freeCount: free,
      lockedCount: locked,
      bookedCount: booked,
      selectedSpot: selected,
    };
  }, [parkingSpots, selectedId]);

  function renderBay(spot, index) {
    const id = spot?._id ?? spot?.id ?? spot?.slotname ?? index;
    const label = spot?.slotname || spot?.name || `S-${index + 1}`;
    const state = getSlotState(spot);
    const lockedByMe =
      state === "locked" &&
      currentUserId &&
      getOwnerId(spot?.lockedBy) === currentUserId;
    const selectable = state === "available" || lockedByMe;
    const isSelected = selectedId === id;

    const bgColor =
      state === "booked"
        ? "#f8fafc"
        : state === "locked"
          ? lockedByMe
            ? "#fef3c7"
            : "#fffbeb"
          : isSelected
            ? "#e0f2fe"
            : "#ffffff";

    return (
      <button
        key={id}
        type="button"
        disabled={!selectable}
        onClick={() => setSelectedId((prev) => (prev === id ? null : id))}
        title={
          state === "locked"
            ? lockedByMe
              ? "Locked by you — complete booking"
              : "Temporarily locked by another driver"
            : state === "booked"
              ? "Booked"
              : "Available"
        }
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: 80,
          border: "none",
          borderBottom: "1px solid #e2e8f0",
          backgroundColor: bgColor,
          outline: isSelected
            ? "2px solid #0ea5e9"
            : lockedByMe
              ? "2px solid #f59e0b"
              : "none",
          outlineOffset: "-2px",
          cursor: selectable ? "pointer" : "not-allowed",
          transition: "background-color 0.15s ease",
        }}>
        {state === "available" && (
          <span
            style={{
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: isSelected ? "#0284c7" : "#0ea5e9",
            }}>
            {label}
          </span>
        )}

        {state === "locked" && (
          <>
            <LockIcon />
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#b45309",
                marginTop: 2,
              }}>
              {lockedByMe ? `${label} · YOUR LOCK` : `${label} · LOCKED`}
            </span>
          </>
        )}

        {state === "booked" && (
          <>
            <CarIcon />
            <span style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>
              {label}
            </span>
          </>
        )}
      </button>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f1f5f9",
        color: "#0f172a",
      }}>
      <style>{`
        .pf-shell {
          max-width: 1100px;
          margin: 0 auto;
          padding: 16px 12px 92px;
        }
        .pf-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
          align-items: start;
        }
        .pf-sidebar-book {
          display: none;
        }
        .pf-mobile-book {
          display: block;
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 20;
        }
        @media (min-width: 900px) {
          .pf-shell {
            padding: 28px 24px 40px;
          }
          .pf-layout {
            grid-template-columns: minmax(420px, 1.3fr) minmax(300px, 0.9fr);
            gap: 28px;
          }
          .pf-sidebar {
            position: sticky;
            top: 24px;
          }
          .pf-sidebar-book {
            display: block;
          }
          .pf-mobile-book {
            display: none;
          }
        }
      `}</style>

      <header
        style={{
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
        }}>
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
              ParkFlow · {user?.name || "Driver"}
            </div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
              {user?.contactNumber || "—"} · {user?.vehicleNumber || "—"} ·{" "}
              {user?.role || "customer"}
            </div>
          </div>

          <span
            style={{
              backgroundColor: "#f0f9ff",
              color: "#0284c7",
              fontSize: 12,
              fontWeight: 700,
              padding: "6px 12px",
              borderRadius: 999,
            }}>
            {freeCount} Free · {lockedCount} Locked
          </span>
        </div>
      </header>

      <main className="pf-shell">
        {loading && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 16,
              padding: 32,
              color: "#64748b",
              fontSize: 14,
              border: "1px solid #e2e8f0",
            }}>
            Loading parking slots...
          </div>
        )}

        {error && (
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#dc2626",
              fontSize: 14,
            }}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="pf-layout">
            <section
              style={{
                backgroundColor: "#ffffff",
                borderRadius: 18,
                border: "1px solid #e2e8f0",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
                overflow: "hidden",
              }}>
              <div style={{ height: 5, backgroundColor: "#e2e8f0" }}>
                <div
                  style={{
                    width: `${
                      parkingSpots.length
                        ? (freeCount / parkingSpots.length) * 100
                        : 0
                    }%`,
                    height: "100%",
                    backgroundColor: "#38bdf8",
                    transition: "width 0.2s ease",
                  }}
                />
              </div>

              <div style={{ padding: "20px 18px 14px" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 64px 1fr",
                    gap: 10,
                    alignItems: "stretch",
                  }}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <div
                      style={{
                        height: 44,
                        border: "1px solid #e2e8f0",
                        borderBottom: "none",
                        borderTopLeftRadius: 44,
                      }}
                    />
                    <div
                      style={{
                        borderLeft: "1px solid #e2e8f0",
                        borderRight: "1px solid #e2e8f0",
                        borderTop: "1px solid #e2e8f0",
                      }}>
                      {leftColumn.map((spot, idx) => renderBay(spot, idx))}
                    </div>
                    <div
                      style={{
                        height: 58,
                        border: "1px solid #e2e8f0",
                        borderTop: "none",
                        borderBottomLeftRadius: 44,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "center",
                        paddingBottom: 8,
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#94a3b8",
                      }}>
                      PILLAR NO. 23
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#f8fafc",
                      borderRadius: 12,
                      margin: "44px 0 58px",
                    }}>
                    <span
                      style={{
                        writingMode: "vertical-rl",
                        transform: "rotate(180deg)",
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: "0.24em",
                        color: "#cbd5e1",
                        whiteSpace: "nowrap",
                      }}>
                      {freeCount} SLOTS FREE
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <div
                      style={{
                        height: 44,
                        border: "1px solid #e2e8f0",
                        borderBottom: "none",
                        borderTopRightRadius: 44,
                      }}
                    />
                    <div
                      style={{
                        borderLeft: "1px solid #e2e8f0",
                        borderRight: "1px solid #e2e8f0",
                        borderTop: "1px solid #e2e8f0",
                      }}>
                      {rightColumn.map((spot, idx) =>
                        renderBay(spot, leftColumn.length + idx),
                      )}
                    </div>
                    <div
                      style={{
                        height: 58,
                        border: "1px solid #e2e8f0",
                        borderTop: "none",
                        borderBottomRightRadius: 44,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "center",
                        paddingBottom: 8,
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#94a3b8",
                      }}>
                      PILLAR NO. 24
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: "center", padding: "16px 0 4px" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>↑</div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: "#22c55e",
                    }}>
                    ENTRY
                  </div>
                </div>
              </div>
            </section>

            <aside className="pf-sidebar">
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 18,
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 10,
                  }}>
                  <div
                    style={{
                      backgroundColor: "#f0f9ff",
                      borderRadius: 12,
                      padding: 12,
                      textAlign: "center",
                    }}>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#0284c7",
                      }}>
                      {freeCount}
                    </div>
                    <div style={{ fontSize: 11, color: "#0369a1" }}>Free</div>
                  </div>
                  <div
                    style={{
                      backgroundColor: "#fffbeb",
                      borderRadius: 12,
                      padding: 12,
                      textAlign: "center",
                    }}>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#b45309",
                      }}>
                      {lockedCount}
                    </div>
                    <div style={{ fontSize: 11, color: "#92400e" }}>Locked</div>
                  </div>
                  <div
                    style={{
                      backgroundColor: "#f8fafc",
                      borderRadius: 12,
                      padding: 12,
                      textAlign: "center",
                    }}>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#475569",
                      }}>
                      {bookedCount}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>Booked</div>
                  </div>
                </div>

                <div
                  style={{
                    borderTop: "1px solid #e2e8f0",
                    paddingTop: 16,
                  }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: "#64748b",
                    }}>
                    Selected Slot
                  </div>
                  {selectedSpot ? (
                    <div style={{ marginTop: 8 }}>
                      <div
                        style={{
                          fontSize: 24,
                          fontWeight: 800,
                          color: "#0284c7",
                        }}>
                        {selectedSpot.slotname}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          color: "#475569",
                          marginTop: 4,
                        }}>
                        State: {getSlotState(selectedSpot)} · Vehicle:{" "}
                        {user?.vehicleNumber || "—"}
                      </div>
                    </div>
                  ) : (
                    <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>
                      Click any available slot on the map to select it.
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 14,
                    fontSize: 12,
                    color: "#64748b",
                    borderTop: "1px solid #e2e8f0",
                    paddingTop: 14,
                  }}>
                  <span
                    style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        backgroundColor: "#0ea5e9",
                        display: "inline-block",
                      }}
                    />
                    Available
                  </span>
                  <span
                    style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        backgroundColor: "#f59e0b",
                        display: "inline-block",
                      }}
                    />
                    Locked
                  </span>
                  <span
                    style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        backgroundColor: "#334155",
                        display: "inline-block",
                      }}
                    />
                    Booked
                  </span>
                </div>

                <div className="pf-sidebar-book">
                  <button
                    type="button"
                    disabled={!selectedSpot}
                    style={{
                      width: "100%",
                      height: 50,
                      border: "none",
                      borderRadius: 12,
                      color: "#ffffff",
                      fontSize: 14,
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      cursor: selectedSpot ? "pointer" : "not-allowed",
                      background: selectedSpot
                        ? "linear-gradient(90deg, #38bdf8 0%, #6366f1 55%, #a855f7 100%)"
                        : "linear-gradient(90deg, #7dd3fc 0%, #c4b5fd 100%)",
                    }}>
                    {selectedSpot ? `BOOK ${selectedSpot.slotname}` : "BOOK"}
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <div className="pf-mobile-book">
        <button
          type="button"
          disabled={!selectedSpot}
          style={{
            width: "100%",
            height: 56,
            border: "none",
            color: "#ffffff",
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.16em",
            cursor: selectedSpot ? "pointer" : "not-allowed",
            background: selectedSpot
              ? "linear-gradient(90deg, #38bdf8 0%, #6366f1 55%, #a855f7 100%)"
              : "linear-gradient(90deg, #7dd3fc 0%, #c4b5fd 100%)",
          }}>
          {selectedSpot ? `BOOK ${selectedSpot.slotname}` : "BOOK"}
        </button>
      </div>
    </div>
  );
}
