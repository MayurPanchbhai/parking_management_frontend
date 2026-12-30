/** @format */

import { getSlotId, getSlotState, isLockedByUser } from "../utils/slotHelpers";

export function ParkingColumn({
  spots,
  startIndex,
  side, // "left" | "right"
  pillarLabel,
  currentUserId,
  selectedId,
  nowTick,
  disabled,
  onSelect,
}) {
  const isLeft = side === "left";

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          height: 40,
          border: "1px solid #e2e8f0",
          borderBottom: "none",
          borderTopLeftRadius: isLeft ? 40 : 0,
          borderTopRightRadius: isLeft ? 0 : 40,
        }}
      />

      <div
        style={{
          border: "1px solid #e2e8f0",
          borderBottom: "none",
        }}>
        {spots.map((spot, i) => {
          const id = getSlotId(spot, startIndex + i);
          const label = spot?.slotname || `S-${startIndex + i + 1}`;
          const state = getSlotState(spot, nowTick);
          const mine =
            state === "locked" && isLockedByUser(spot, currentUserId);
          const canClick = state === "available" || mine;
          const isSelected = selectedId === id;

          return (
            <button
              key={id}
              type="button"
              disabled={disabled || !canClick}
              onClick={() => onSelect(isSelected ? null : id)}
              style={{
                width: "100%",
                height: 76,
                border: "none",
                borderBottom: "1px solid #e2e8f0",
                backgroundColor:
                  state === "booked"
                    ? "#f8fafc"
                    : state === "locked"
                      ? "#fffbeb"
                      : isSelected
                        ? "#e0f2fe"
                        : "#ffffff",
                outline: isSelected
                  ? "2px solid #0ea5e9"
                  : mine
                    ? "2px solid #f59e0b"
                    : "none",
                outlineOffset: "-2px",
                cursor: disabled || !canClick ? "not-allowed" : "pointer",
                fontWeight: 700,
              }}>
              {state === "available" && (
                <span style={{ color: "#0284c7" }}>{label}</span>
              )}
              {state === "locked" && (
                <span style={{ color: "#b45309", fontSize: 12 }}>
                  🔒 {label} {mine ? "(You)" : "(Locked)"}
                </span>
              )}
              {state === "booked" && (
                <span style={{ color: "#475569", fontSize: 12 }}>
                  🚗 {label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        style={{
          height: 52,
          border: "1px solid #e2e8f0",
          borderTop: "none",
          borderBottomLeftRadius: isLeft ? 40 : 0,
          borderBottomRightRadius: isLeft ? 0 : 40,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 8,
          fontSize: 10,
          fontWeight: 700,
          color: "#64748b",
        }}>
        {pillarLabel}
      </div>
    </div>
  );
}
