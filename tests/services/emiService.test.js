const { calculateEmi, calculatePotentialScore } = require('../../src/services/emiService');

describe('EMI Service', () => {
  describe('calculateEmi', () => {
    it('should calculate EMI correctly for standard loan', () => {
      const result = calculateEmi(500000, 12.5, 36);

      expect(result.monthly_emi).toBeGreaterThan(0);
      expect(result.total_payment).toBeGreaterThan(500000);
      expect(result.total_interest).toBeGreaterThan(0);
      expect(result.total_payment).toBeCloseTo(result.monthly_emi * 36, 0);
    });

    it('should return rounded values to 2 decimal places', () => {
      const result = calculateEmi(100000, 10, 12);
      expect(Number.isInteger(result.monthly_emi * 100)).toBe(true);
      expect(Number.isInteger(result.total_payment * 100)).toBe(true);
      expect(Number.isInteger(result.total_interest * 100)).toBe(true);
    });

    it('should throw error for invalid parameters', () => {
      expect(() => calculateEmi(0, 10, 12)).toThrow('Invalid EMI parameters');
      expect(() => calculateEmi(100000, 0, 12)).toThrow('Invalid EMI parameters');
      expect(() => calculateEmi(100000, 10, 0)).toThrow('Invalid EMI parameters');
    });

    it('should match known EMI formula result', () => {
      const P = 1000000;
      const annualRate = 12;
      const n = 60;
      const r = annualRate / 12 / 100;
      const expectedEmi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

      const result = calculateEmi(P, annualRate, n);
      expect(result.monthly_emi).toBeCloseTo(Math.round(expectedEmi * 100) / 100, 2);
    });
  });

  describe('calculatePotentialScore', () => {
    it('should sum estimated gains from open gaps', () => {
      const openGaps = [
        { estimated_score_gain: 15 },
        { estimated_score_gain: 25 },
      ];
      expect(calculatePotentialScore(700, openGaps)).toBe(740);
    });

    it('should cap potential score at 900', () => {
      const openGaps = [{ estimated_score_gain: 250 }];
      expect(calculatePotentialScore(800, openGaps)).toBe(900);
    });

    it('should handle null current score', () => {
      expect(calculatePotentialScore(null, [{ estimated_score_gain: 10 }])).toBe(10);
    });

    it('should return current score when no open gaps', () => {
      expect(calculatePotentialScore(750, [])).toBe(750);
    });
  });
});
