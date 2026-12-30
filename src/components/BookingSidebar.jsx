/** @format */

import { getRemainingLockSeconds, getSlotState } from "../utils/slotHelpers";

export function BookingSidebar({
  freeCount,
  lockedCount,
  bookedCount,
  selectedSpot,
  vehicleNumber,
  nowTick,
  lockWarning,
  bookingMessage,
  actionLoading,
  hasActiveBooking,
  onBook,
}) {
  const remainingSec = selectedSpot
    ? getRemainingLockSeconds(selectedSpot, nowTick)
    : 0;
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const selectedState = selectedSpot
    ? getSlotState(selectedSpot, nowTick)
    : null;

  return (
    <aside
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 16,
        border: "1px solid #e2e8f0",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 8,
        }}>
        <div
          style={{
            background: "#f0f9ff",
            padding: 10,
            borderRadius: 10,
            textAlign: "center",
          }}>
          <strong>{freeCount}</strong>
          <div style={{ fontSize: 11 }}>Free</div>
        </div>
        <div
          style={{
            background: "#fffbeb",
            padding: 10,
            borderRadius: 10,
            textAlign: "center",
          }}>
          <strong>{lockedCount}</strong>
          <div style={{ fontSize: 11 }}>Locked</div>
        </div>
        <div
          style={{
            background: "#f8fafc",
            padding: 10,
            borderRadius: 10,
            textAlign: "center",
          }}>
          <strong>{bookedCount}</strong>
          <div style={{ fontSize: 11 }}>Booked</div>
        </div>
      </div>

      {/* Selected Slot + Lock Warning inside Selected Slot box */}
      <div
        style={{
          border: "1px solid #e2e8f0",
          borderRadius: 12,
          padding: 14,
          background: "#f8fafc",
        }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>
          Selected Slot
        </div>

        {selectedSpot ? (
          <div style={{ marginTop: 6 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#0284c7" }}>
              {selectedSpot.slotname}
            </div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
              Status: {selectedState} · Vehicle: {vehicleNumber || "—"}
            </div>
            {remainingSec > 0 && (
              <div
                style={{
                  fontSize: 12,
                  color: "#b45309",
                  fontWeight: 600,
                  marginTop: 4,
                }}>
                Lock expires in {mins}:{String(secs).padStart(2, "0")}
              </div>
            )}
          </div>
        ) : (
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>
            Tap an available slot to lock and select it.
          </div>
        )}

        {lockWarning && (
          <div
            style={{
              marginTop: 10,
              padding: "8px 10px",
              borderRadius: 8,
              background: "#fef3c7",
              border: "1px solid #fcd34d",
              color: "#92400e",
              fontSize: 12,
              fontWeight: 600,
            }}>
            {lockWarning}
          </div>
        )}
      </div>

      {bookingMessage && (
        <div
          style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "#dcfce7",
            border: "1px solid #86efac",
            color: "#166534",
            fontSize: 13,
            fontWeight: 600,
          }}>
          {bookingMessage}
        </div>
      )}

      {hasActiveBooking && (
        <div style={{ color: "#166534", fontSize: 13, fontWeight: 600 }}>
          You already have an active parking booking. Checkout and release it before booking another slot.
        </div>
      )}

      <button
        type="button"
        disabled={!selectedSpot || actionLoading || hasActiveBooking}
        onClick={onBook}
        style={{
          height: 48,
          border: "none",
          borderRadius: 12,
          fontWeight: 700,
          cursor: !selectedSpot || actionLoading || hasActiveBooking ? "not-allowed" : "pointer",
          background:
            selectedSpot && !actionLoading && !hasActiveBooking
              ? "linear-gradient(90deg, #38bdf8, #6366f1, #a855f7)"
              : "#cbd5e1",
          color: selectedSpot && !actionLoading && !hasActiveBooking ? "#fff" : "#334155",
        }}>
        {actionLoading
          ? "PROCESSING..."
          : selectedSpot
            ? `BOOK ${selectedSpot.slotname}`
            : "BOOK"}
      </button>
    </aside>
  );
}
