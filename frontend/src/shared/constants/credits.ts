/**
 * SKILLHOP CREDIT ECONOMY CONFIGURATION
 * Centralized business rules for the non-monetary credit exchange.
 */

export const INITIAL_STARTER_CREDITS = 5;

// Verified active duration thresholds (in minutes)
export const MIN_VERIFIED_MINUTES_FOR_CREDIT = 15; // Minimum verified minutes to earn any credits
export const MIN_ABSOLUTE_SESSION_DURATION = 5;    // Below this, 0 credits are awarded and full escrow is refunded

/**
 * Calculate credits earned based on VERIFIED active minutes.
 * 
 * Rules:
 * < 5 min: 0 credits (Anti-abuse threshold: call was aborted/empty)
 * 5 - 14 min: 0 credits (Learner refunded, teacher receives 0)
 * 15 - 29 min: 1 credit
 * 30 - 44 min: 2 credits
 * 45 - 59 min: 3 credits
 * 60+ min: 4 credits (or 1 credit per additional 15 mins)
 */
export function calculateCreditsForDuration(verifiedMinutes: number): number {
  if (verifiedMinutes < MIN_VERIFIED_MINUTES_FOR_CREDIT) {
    return 0;
  }
  if (verifiedMinutes < 30) {
    return 1;
  }
  if (verifiedMinutes < 45) {
    return 2;
  }
  if (verifiedMinutes < 60) {
    return 3;
  }
  return 4 + Math.floor((verifiedMinutes - 60) / 15);
}

/**
 * Estimate required escrow credits for a booked duration (in minutes).
 */
export function calculateRequiredCredits(bookingDurationMinutes: number): number {
  if (bookingDurationMinutes <= 15) return 1;
  if (bookingDurationMinutes <= 30) return 2;
  if (bookingDurationMinutes <= 45) return 3;
  if (bookingDurationMinutes <= 60) return 4;
  return 4 + Math.ceil((bookingDurationMinutes - 60) / 15);
}
