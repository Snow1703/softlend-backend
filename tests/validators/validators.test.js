const {
  createCustomerSchema,
  updateCustomerSchema,
  creditScoreSchema,
  createCreditGapSchema,
  createOfferSchema,
  updateOfferStatusSchema,
  PAN_PATTERN,
  MOBILE_PATTERN,
} = require('../../src/validators');

describe('Validators', () => {
  describe('createCustomerSchema', () => {
    const validCustomer = {
      name: 'John Doe',
      email: 'john@example.com',
      mobile: '9876543210',
      pan: 'ABCDE1234F',
    };

    it('should validate a correct customer payload', () => {
      const { error } = createCustomerSchema.validate(validCustomer);
      expect(error).toBeUndefined();
    });

    it('should reject mobile with less than 10 digits', () => {
      const { error } = createCustomerSchema.validate({ ...validCustomer, mobile: '987654321' });
      expect(error).toBeDefined();
      expect(error.details[0].message).toMatch(/10 digits/);
    });

    it('should reject invalid PAN format', () => {
      const { error } = createCustomerSchema.validate({ ...validCustomer, pan: 'INVALID123' });
      expect(error).toBeDefined();
    });

    it('should accept valid PAN pattern', () => {
      expect(PAN_PATTERN.test('ABCDE1234F')).toBe(true);
      expect(PAN_PATTERN.test('abcde1234f')).toBe(false);
    });

    it('should accept valid mobile pattern', () => {
      expect(MOBILE_PATTERN.test('9876543210')).toBe(true);
      expect(MOBILE_PATTERN.test('987654321')).toBe(false);
      expect(MOBILE_PATTERN.test('98765432101')).toBe(false);
    });
  });

  describe('updateCustomerSchema', () => {
    it('should require at least one field', () => {
      const { error } = updateCustomerSchema.validate({});
      expect(error).toBeDefined();
    });

    it('should allow partial updates', () => {
      const { error } = updateCustomerSchema.validate({ name: 'Jane Doe' });
      expect(error).toBeUndefined();
    });
  });

  describe('creditScoreSchema', () => {
    it('should validate score within CIBIL range', () => {
      const { error, value } = creditScoreSchema.validate({ cibil_score: 720 });
      expect(error).toBeUndefined();
      expect(value.cibil_score).toBe(720);
    });

    it('should reject score below 300', () => {
      const { error } = creditScoreSchema.validate({ cibil_score: 250 });
      expect(error).toBeDefined();
    });
  });

  describe('createCreditGapSchema', () => {
    it('should validate credit gap payload', () => {
      const { error } = createCreditGapSchema.validate({
        gap_type: 'high_utilization',
        description: 'Credit utilization is above 30%',
        estimated_score_gain: 20,
      });
      expect(error).toBeUndefined();
    });
  });

  describe('createOfferSchema', () => {
    it('should validate offer payload', () => {
      const { error } = createOfferSchema.validate({
        loan_amount: 500000,
        interest_rate: 12.5,
        tenure_months: 36,
        min_score_required: 700,
      });
      expect(error).toBeUndefined();
    });

    it('should reject negative loan amount', () => {
      const { error } = createOfferSchema.validate({
        loan_amount: -1000,
        interest_rate: 12.5,
        tenure_months: 36,
        min_score_required: 700,
      });
      expect(error).toBeDefined();
    });
  });

  describe('updateOfferStatusSchema', () => {
    it('should accept valid statuses', () => {
      ['pending', 'active', 'disbursed'].forEach((status) => {
        const { error } = updateOfferStatusSchema.validate({ status });
        expect(error).toBeUndefined();
      });
    });

    it('should reject invalid status', () => {
      const { error } = updateOfferStatusSchema.validate({ status: 'cancelled' });
      expect(error).toBeDefined();
    });
  });
});
