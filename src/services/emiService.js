/**
 * Calculate EMI using the standard formula:
 * EMI = [P × r × (1+r)^n] / [(1+r)^n - 1]
 *
 * @param {number} principal - Loan amount (P)
 * @param {number} annualRate - Annual interest rate in percentage
 * @param {number} tenureMonths - Loan tenure in months (n)
 * @returns {object} EMI calculation breakdown
 */
const calculateEmi = (principal, annualRate, tenureMonths) => {
  const P = parseFloat(principal);
  const r = parseFloat(annualRate) / 12 / 100;
  const n = parseInt(tenureMonths, 10);

  if (P <= 0 || r <= 0 || n <= 0) {
    throw new Error('Invalid EMI parameters: principal, rate, and tenure must be positive');
  }

  const compoundFactor = Math.pow(1 + r, n);
  const emi = (P * r * compoundFactor) / (compoundFactor - 1);
  const totalPayment = emi * n;
  const totalInterest = totalPayment - P;

  return {
    monthly_emi: roundToTwo(emi),
    total_payment: roundToTwo(totalPayment),
    total_interest: roundToTwo(totalInterest),
  };
};

const roundToTwo = (value) => Math.round(value * 100) / 100;

/**
 * Calculate potential credit score from current score and open gaps
 */
const calculatePotentialScore = (currentScore, openGaps) => {
  const baseScore = currentScore || 0;
  const gain = openGaps.reduce((sum, gap) => sum + gap.estimated_score_gain, 0);
  return Math.min(baseScore + gain, 900);
};

module.exports = {
  calculateEmi,
  calculatePotentialScore,
  roundToTwo,
};
