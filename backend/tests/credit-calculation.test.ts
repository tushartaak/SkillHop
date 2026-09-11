import { CreditCalculationService } from '../src/services/credit-calculation.service.js';

describe('CreditCalculationService Unit Tests', () => {
  describe('calculateReward (Verified Minutes -> Earned Credits)', () => {
    it('awards 0 credits for calls shorter than 5 minutes (anti-abuse check)', () => {
      expect(CreditCalculationService.calculateReward(0)).toBe(0);
      expect(CreditCalculationService.calculateReward(2)).toBe(0);
      expect(CreditCalculationService.calculateReward(4)).toBe(0);
    });

    it('awards 0 credits for 5 to 14 verified minutes (below 15m threshold)', () => {
      expect(CreditCalculationService.calculateReward(5)).toBe(0);
      expect(CreditCalculationService.calculateReward(10)).toBe(0);
      expect(CreditCalculationService.calculateReward(14)).toBe(0);
    });

    it('awards 1 credit for 15 to 29 verified minutes', () => {
      expect(CreditCalculationService.calculateReward(15)).toBe(1);
      expect(CreditCalculationService.calculateReward(20)).toBe(1);
      expect(CreditCalculationService.calculateReward(29)).toBe(1);
    });

    it('awards 2 credits for 30 to 44 verified minutes', () => {
      expect(CreditCalculationService.calculateReward(30)).toBe(2);
      expect(CreditCalculationService.calculateReward(40)).toBe(2);
      expect(CreditCalculationService.calculateReward(44)).toBe(2);
    });

    it('awards 3 credits for 45 to 59 verified minutes', () => {
      expect(CreditCalculationService.calculateReward(45)).toBe(3);
      expect(CreditCalculationService.calculateReward(50)).toBe(3);
      expect(CreditCalculationService.calculateReward(59)).toBe(3);
    });

    it('awards 4 credits for 60 verified minutes', () => {
      expect(CreditCalculationService.calculateReward(60)).toBe(4);
      expect(CreditCalculationService.calculateReward(74)).toBe(4);
      expect(CreditCalculationService.calculateReward(75)).toBe(5);
    });
  });

  describe('calculateRequiredCredits (Booking Duration -> Required Escrow)', () => {
    it('correctly calculates required escrow credits for booking slots', () => {
      expect(CreditCalculationService.calculateRequiredCredits(15)).toBe(1);
      expect(CreditCalculationService.calculateRequiredCredits(30)).toBe(2);
      expect(CreditCalculationService.calculateRequiredCredits(45)).toBe(3);
      expect(CreditCalculationService.calculateRequiredCredits(60)).toBe(4);
    });
  });
});
