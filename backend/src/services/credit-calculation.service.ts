export class CreditCalculationService {
  /**
   * Minimum active threshold to avoid fraud/aborted calls (anti-abuse)
   */
  public static readonly MIN_ABSOLUTE_DURATION_MINUTES = 5;

  /**
   * Minimum verified duration required to earn any credits (15 minutes)
   */
  public static readonly MIN_CREDIT_EARNING_DURATION_MINUTES = 15;

  /**
   * Centralized formula mapping verified duration in minutes to earned credits.
   * 
   * - < 5 verified minutes = 0 credits
   * - 5–14 minutes = 0 credits
   * - 15–29 minutes = 1 credit
   * - 30–44 minutes = 2 credits
   * - 45–59 minutes = 3 credits
   * - 60+ minutes = 4 credits (plus 1 credit per additional 15 minutes)
   */
  public static calculateReward(verifiedMinutes: number): number {
    if (verifiedMinutes < this.MIN_CREDIT_EARNING_DURATION_MINUTES) {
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
   * Calculate required escrow credits when a learner schedules a session.
   * 
   * - 15 min = 1 credit
   * - 30 min = 2 credits
   * - 45 min = 3 credits
   * - 60 min = 4 credits
   */
  public static calculateRequiredCredits(bookingMinutes: number): number {
    if (bookingMinutes <= 15) return 1;
    if (bookingMinutes <= 30) return 2;
    if (bookingMinutes <= 45) return 3;
    if (bookingMinutes <= 60) return 4;
    return 4 + Math.ceil((bookingMinutes - 60) / 15);
  }
}
