/** @format */

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ParkingColumn } from "../components/ParkingColumn";
import { BookingSidebar } from "../components/BookingSidebar";
import {
  getSlotId,
  getSlotState,
  isBookedByUser,
  isLockedByUser,
} from "../utils/slotHelpers";
import {
  bookParkingSlot,
  getCheckoutBill,
  getParking,
  lockParkingSlot,
  releaseParkingSlot,
} from "../api/parkingApi";

function extractSpotsList(res) {
  const list = Array.isArray(res)
    ? res
    : (res?.slots ?? res?.parkingSpots ?? res?.spots ?? res?.data ?? []);
  if (!Array.isArray(list)) {
    throw new Error("Parking response did not contain a list of spots.");
  }
  return list;
}

export function Dashboard() {
  const { user } = useAuth();
  const currentUserId = user?._id ?? user?.id ?? null;

  const [spots, setSpots] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [ownedLockId, setOwnedLockId] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [lockWarning, setLockWarning] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [checkout, setCheckout] = useState(null);

  const loadSpots = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setError("");
    try {
      const res = await getParking();
      const list = extractSpotsList(res);
      setSpots(list);
      setNowTick(Date.now());
      return list;
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Could not load parking spots.",
      );
      return [];
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  // Initial load + restore any lock owned by the current user
  useEffect(() => {
    let active = true;
    loadSpots(true).then((list) => {
      if (!active || !currentUserId) return;
      const mine = list.find(
        (s) =>
          getSlotState(s, Date.now()) === "locked" &&
          isLockedByUser(s, currentUserId),
      );
      if (mine) {
        const id = getSlotId(mine, 0);
        setSelectedId(id);
        setOwnedLockId(id);
      }
    });
    return () => {
      active = false;
    };
  }, [currentUserId, loadSpots]);

  // 1-second tick while any lock has an expiration time so expired locks revert to Free
  useEffect(() => {
    const hasExpiringLock = spots.some((s) => Boolean(s?.lockExpiresAt));
    if (!hasExpiringLock) return undefined;

    const timer = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [spots]);

  // Refresh all spots as soon as the nearest server lock expires.
  useEffect(() => {
    const nextExpiry = spots
      .filter((spot) => spot?.lockedBy && spot?.lockExpiresAt)
      .map((spot) => new Date(spot.lockExpiresAt).getTime())
      .filter((time) => time > Date.now())
      .sort((a, b) => a - b)[0];

    if (!nextExpiry) return undefined;

    const timer = setTimeout(() => {
      setNowTick(Date.now());
      loadSpots(false);
    }, Math.max(0, nextExpiry - Date.now() + 50));

    return () => clearTimeout(timer);
  }, [spots, loadSpots]);

  // Poll backend periodically so other users' locks and bookings stay fresh
  useEffect(() => {
    const poll = setInterval(() => {
      loadSpots(false);
    }, 15000);

    return () => clearInterval(poll);
  }, [loadSpots]);

  // Only warn if a lock this user actually owned expired or was taken
  useEffect(() => {
    if (!ownedLockId) return;
    const current = spots.find((s, i) => getSlotId(s, i) === ownedLockId);
    if (!current) {
      setOwnedLockId(null);
      if (selectedId === ownedLockId) setSelectedId(null);
      return;
    }

    const state = getSlotState(current, nowTick);
    if (state === "booked") {
      setOwnedLockId(null);
      if (selectedId === ownedLockId) setSelectedId(null);
      return;
    }

    if (state === "available") {
      setOwnedLockId(null);
      if (selectedId === ownedLockId) setSelectedId(null);
      setLockWarning(`Lock on ${current.slotname} expired. Choose a spot again.`);
      return;
    }

    if (state === "locked" && !isLockedByUser(current, currentUserId)) {
      setOwnedLockId(null);
      if (selectedId === ownedLockId) setSelectedId(null);
      setLockWarning(
        `Lock on ${current.slotname} expired or was taken by another user.`,
      );
    }
  }, [spots, ownedLockId, selectedId, nowTick, currentUserId]);

  const mid = Math.ceil(spots.length / 2);
  const leftSpots = spots.slice(0, mid);
  const rightSpots = spots.slice(mid);

  const freeCount = spots.filter(
    (s) => getSlotState(s, nowTick) === "available",
  ).length;
  const lockedCount = spots.filter(
    (s) => getSlotState(s, nowTick) === "locked",
  ).length;
  const bookedCount = spots.filter(
    (s) => getSlotState(s, nowTick) === "booked",
  ).length;

  const selectedSpot =
    spots.find((s, i) => getSlotId(s, i) === selectedId) || null;

  const myBookedSpots = spots.filter(
    (s) =>
      getSlotState(s, nowTick) === "booked" && isBookedByUser(s, currentUserId),
  );
  const hasActiveBooking = myBookedSpots.length > 0;
  const activeParkingSpot = myBookedSpots[0] ?? null;

  async function handleSelectSlot(nextId) {
    if (actionLoading || hasActiveBooking) return;
    setError("");
    setLockWarning("");
    setBookingMessage("");

    if (nextId === null) {
      setSelectedId(null);
      return;
    }

    const targetSpot = spots.find((s, i) => getSlotId(s, i) === nextId);
    if (!targetSpot?._id) return;

    setActionLoading(true);
    try {
      const lockRes = await lockParkingSlot(targetSpot._id);
      // Refresh first so the ownership effect sees the new locked state.
      // Setting ownedLockId while `spots` still says available clears selection.
      await loadSpots(false);
      setSelectedId(nextId);
      setOwnedLockId(nextId);
      setLockWarning(
        lockRes?.message || `${targetSpot.slotname} is locked for you.`,
      );
    } catch (err) {
      setOwnedLockId(null);
      setLockWarning(
        err?.response?.data?.message ||
          "Parking spot is already locked or booked.",
      );
      await loadSpots(false);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleBook() {
    if (!selectedSpot?._id || actionLoading || hasActiveBooking) return;
    setError("");
    setLockWarning("");
    setBookingMessage("");
    setActionLoading(true);

    try {
      const res = await bookParkingSlot({
        slotId: selectedSpot._id,
        vehicleNumber: user?.vehicleNumber,
      });
      setBookingMessage(
        res?.message || `Your slot ${selectedSpot.slotname} is booked.`,
      );
      setSelectedId(null);
      setOwnedLockId(null);
      await loadSpots(false);
    } catch (err) {
      setLockWarning(
        err?.response?.data?.message ||
          "Could not book slot. Lock may have expired.",
      );
      await loadSpots(false);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCheckout(spot) {
    if (!spot?._id || actionLoading) return;
    setError("");
    setActionLoading(true);
    try {
      const preview = await getCheckoutBill(spot._id);
      setCheckout({ spot, billing: preview?.data?.billing });
    } catch (err) {
      setLockWarning(err?.response?.data?.message || "Could not calculate checkout bill.");
    } finally {
      setActionLoading(false);
    }
  }

  async function confirmCheckout() {
    if (!checkout?.spot?._id || actionLoading) return;
    setActionLoading(true);
    setError("");
    try {
      const result = await releaseParkingSlot({ slotId: checkout.spot._id });
      setBookingMessage(result?.message || `${checkout.spot.slotname} released.`);
      setCheckout(null);
      await loadSpots(false);
    } catch (err) {
      setLockWarning(err?.response?.data?.message || "Could not release parking slot.");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#e8eef5", padding: 20, color: "#0f172a" }}>
      <div style={{ maxWidth: 1040, margin: "0 auto" }}>
        <header style={{ marginBottom: 16 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              color: "#0f172a",
              fontWeight: 800,
            }}>
            ParkFlow · {user?.name || "Driver"}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
            {freeCount} free · {lockedCount} locked · {bookedCount} booked
          </p>
        </header>

        {loading && <p>Loading spots...</p>}
        {error && <p style={{ color: "#dc2626" }}>{error}</p>}

        {!loading && !error && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: 20,
                alignItems: "start",
              }}>
              <section
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  border: "1px solid #e2e8f0",
                  padding: 16,
                }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 48px 1fr",
                    gap: 8,
                  }}>
                  <ParkingColumn
                    spots={leftSpots}
                    startIndex={0}
                    side="left"
                    pillarLabel="PILLAR 23"
                    currentUserId={currentUserId}
                    selectedId={selectedId}
                    nowTick={nowTick}
                    disabled={actionLoading || hasActiveBooking}
                    onSelect={handleSelectSlot}
                  />

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#64748b",
                      fontSize: 11,
                      fontWeight: 700,
                      writingMode: "vertical-rl",
                      transform: "rotate(180deg)",
                    }}>
                    {freeCount} FREE
                  </div>

                  <ParkingColumn
                    spots={rightSpots}
                    startIndex={mid}
                    side="right"
                    pillarLabel="PILLAR 24"
                    currentUserId={currentUserId}
                    selectedId={selectedId}
                    nowTick={nowTick}
                    disabled={actionLoading || hasActiveBooking}
                    onSelect={handleSelectSlot}
                  />
                </div>

                <div
                  style={{
                    textAlign: "center",
                    marginTop: 12,
                    color: "#15803d",
                    fontWeight: 700,
                    fontSize: 12,
                  }}>
                  ↑ ENTRY
                </div>
              </section>

              <BookingSidebar
                freeCount={freeCount}
                lockedCount={lockedCount}
                bookedCount={bookedCount}
                selectedSpot={selectedSpot}
                vehicleNumber={user?.vehicleNumber}
                nowTick={nowTick}
                lockWarning={lockWarning}
                bookingMessage={bookingMessage}
                actionLoading={actionLoading}
                hasActiveBooking={hasActiveBooking}
                onBook={handleBook}
              />
            </div>

            <section
              style={{
                marginTop: 24,
                background: "#fff",
                borderRadius: 16,
                border: "1px solid #e2e8f0",
                padding: 20,
              }}>
              <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>
                Your Booked Slots ({myBookedSpots.length})
              </h2>

              {myBookedSpots.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                  No slots booked by you yet.
                </p>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(190px, 1fr))",
                    gap: 12,
                  }}>
                  {myBookedSpots.map((spot) => (
                    <div
                      key={spot._id ?? spot.slotname}
                      style={{
                        border: "1px solid #bae6fd",
                        background: "#f0f9ff",
                        borderRadius: 12,
                        padding: 14,
                      }}>
                      <div style={{ fontWeight: 800, color: "#0369a1" }}>
                        🚗 {spot.slotname}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#475569",
                          marginTop: 4,
                        }}>
                        Vehicle:{" "}
                        {spot.vehicalNumber || user?.vehicleNumber || "—"}
                      </div>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleCheckout(spot)}
                        style={{ marginTop: 10, padding: "8px 12px", border: 0, borderRadius: 8, background: "#0f766e", color: "white", fontWeight: 700, cursor: actionLoading ? "wait" : "pointer" }}>
                        Checkout and release
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {activeParkingSpot && (
              <section
                style={{
                  marginTop: 16,
                  background: "#fff",
                  borderRadius: 16,
                  border: "1px solid #bbf7d0",
                  padding: 20,
                }}>
                <h2 style={{ margin: "0 0 12px", fontSize: 16, color: "#166534" }}>
                  My Parking
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
                  <div><strong>Name</strong><div>{user?.name || "—"}</div></div>
                  <div><strong>Vehicle number</strong><div>{activeParkingSpot.vehicalNumber || user?.vehicleNumber || "—"}</div></div>
                  <div><strong>Parking spot</strong><div>{activeParkingSpot.slotname}</div></div>
                  <div><strong>Parked since</strong><div>{activeParkingSpot.parkingTime ? new Date(activeParkingSpot.parkingTime).toLocaleString() : "—"}</div></div>
                </div>
              </section>
            )}
            {checkout && (
              <div role="dialog" aria-modal="true" aria-labelledby="checkout-title" style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,.55)", display: "grid", placeItems: "center", padding: 20, zIndex: 10 }}>
                <section style={{ width: "min(100%, 420px)", background: "white", borderRadius: 16, padding: 22, color: "#0f172a" }}>
                  <h2 id="checkout-title" style={{ marginTop: 0 }}>Checkout {checkout.spot.slotname}</h2>
                  <p>Duration: {checkout.billing?.durationMinutes ?? 0} minutes</p>
                  <p>Rate: ₹{checkout.billing?.ratePerHour ?? 0} per hour</p>
                  <p style={{ fontSize: 22, fontWeight: 800 }}>Amount due: ₹{checkout.billing?.amount ?? 0}</p>
                  <p style={{ color: "#64748b", fontSize: 12 }}>Confirm simulated payment to release this slot.</p>
                  {error && <p style={{ color: "#dc2626" }}>{error}</p>}
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="button" disabled={actionLoading} onClick={() => setCheckout(null)} style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 12px", background: "#fff", color: "#334155", fontWeight: 600, cursor: actionLoading ? "not-allowed" : "pointer" }}>Cancel</button>
                    <button type="button" disabled={actionLoading} onClick={confirmCheckout} style={{ border: 0, borderRadius: 8, padding: "9px 12px", background: actionLoading ? "#94a3b8" : "#0f766e", color: "#fff", fontWeight: 700, cursor: actionLoading ? "wait" : "pointer" }}>{actionLoading ? "Processing..." : "Confirm payment and release"}</button>
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
