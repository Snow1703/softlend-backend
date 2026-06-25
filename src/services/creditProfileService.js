const { CreditGap } = require('../models');
const customerService = require('./customerService');
const { calculatePotentialScore } = require('./emiService');

const getCreditProfile = async (customerId) => {
  const customer = await customerService.getCustomerById(customerId);

  const gaps = await CreditGap.findAll({
    where: { customer_id: customerId },
    order: [['created_at', 'DESC']],
  });

  const openGaps = gaps.filter((g) => g.status === 'open');
  const resolvedGaps = gaps.filter((g) => g.status === 'resolved');

  const currentScore = customer.cibil_score;
  const potentialScore = calculatePotentialScore(currentScore, openGaps);

  return {
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      mobile: customer.mobile,
      pan: customer.pan,
      cibil_score: currentScore,
      score_fetched_at: customer.score_fetched_at,
      created_at: customer.created_at,
      updated_at: customer.updated_at,
    },
    gaps,
    open_gaps_count: openGaps.length,
    resolved_gaps_count: resolvedGaps.length,
    current_score: currentScore,
    potential_score: potentialScore,
  };
};

const getImprovementSummary = async (customerId) => {
  const profile = await getCreditProfile(customerId);

  const openGaps = profile.gaps.filter((g) => g.status === 'open');
  const totalPotentialGain = openGaps.reduce((sum, g) => sum + g.estimated_score_gain, 0);

  const prioritizedGaps = [...openGaps].sort(
    (a, b) => b.estimated_score_gain - a.estimated_score_gain
  );

  return {
    customer_id: customerId,
    current_score: profile.current_score,
    potential_score: profile.potential_score,
    total_potential_gain: totalPotentialGain,
    open_gaps_count: profile.open_gaps_count,
    resolved_gaps_count: profile.resolved_gaps_count,
    recommended_actions: prioritizedGaps.map((gap) => ({
      gap_id: gap.id,
      gap_type: gap.gap_type,
      description: gap.description,
      estimated_score_gain: gap.estimated_score_gain,
      priority: gap.estimated_score_gain >= 20 ? 'high' : gap.estimated_score_gain >= 10 ? 'medium' : 'low',
    })),
    summary:
      openGaps.length === 0
        ? 'No open credit gaps. Credit profile is in good standing.'
        : `Resolving ${openGaps.length} open gap(s) could improve score by up to ${totalPotentialGain} points.`,
  };
};

module.exports = {
  getCreditProfile,
  getImprovementSummary,
};
