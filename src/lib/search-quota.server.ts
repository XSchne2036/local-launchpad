export const GOOGLE_HOURLY_LIMIT = 10;
export const GOOGLE_HOUR_MS = 60 * 60 * 1000;

// Synchronous, in-memory reservations shared only within this running instance.
// Reserve before each upstream attempt; failures are deliberately not refunded.
export function createGoogleRequestQuota() {
  let timestamps: number[] = [];
  return (now = Date.now()) => {
    timestamps = timestamps.filter((timestamp) => timestamp > now - GOOGLE_HOUR_MS);
    const oldest = timestamps[0];
    if (timestamps.length >= GOOGLE_HOURLY_LIMIT && oldest !== undefined) {
      return { allowed: false, retryAt: oldest + GOOGLE_HOUR_MS, used: timestamps.length, limit: GOOGLE_HOURLY_LIMIT };
    }
    timestamps.push(now);
    return { allowed: true, retryAt: 0, used: timestamps.length, limit: GOOGLE_HOURLY_LIMIT };
  };
}

export const reserveGoogleRequest = createGoogleRequestQuota();