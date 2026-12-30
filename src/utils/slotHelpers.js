/** @format */

export function getSlotId(spot, index) {
  return spot?._id ?? spot?.id ?? spot?.slotname ?? index;
}

export function getSlotState(spot, nowMs = Date.now()) {
  if (spot?.booked && spot.booked !== "available") return "booked";
  if (spot?.status === "booked") return "booked";

  const expiresMs = spot?.lockExpiresAt
    ? new Date(spot.lockExpiresAt).getTime()
    : null;
  const hasActiveExpiry = expiresMs !== null && expiresMs > nowMs;

  const isLocked =
    Boolean(spot?.lockedBy) &&
    (spot?.lockExpiresAt ? hasActiveExpiry : spot?.status === "locked");

  if (isLocked) return "locked";
  if (spot?.bookedBy) return "booked";
  return "available";
}

export function isLockedByUser(spot, userId) {
  if (!userId || !spot?.lockedBy) return false;
  const ownerId =
    typeof spot.lockedBy === "string"
      ? spot.lockedBy
      : (spot.lockedBy._id ?? spot.lockedBy.id);
  return String(ownerId) === String(userId);
}

export function isBookedByUser(spot, userId) {
  if (!userId || !spot?.bookedBy) return false;
  const ownerId =
    typeof spot.bookedBy === "string"
      ? spot.bookedBy
      : (spot.bookedBy._id ?? spot.bookedBy.id);
  return String(ownerId) === String(userId);
}

export function getRemainingLockSeconds(spot, nowMs = Date.now()) {
  if (!spot?.lockExpiresAt) return 0;
  const diff = Math.ceil(
    (new Date(spot.lockExpiresAt).getTime() - nowMs) / 1000,
  );
  return diff > 0 ? diff : 0;
}
