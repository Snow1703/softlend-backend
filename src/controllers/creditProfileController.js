const asyncHandler = require('../utils/asyncHandler');
const creditProfileService = require('../services/creditProfileService');

/**
 * @swagger
 * /customers/{id}/credit-profile:
 *   get:
 *     summary: Get complete credit profile for a customer
 *     tags: [Credit Profile]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Credit profile with gaps and potential score
 */
const getCreditProfile = asyncHandler(async (req, res) => {
  const profile = await creditProfileService.getCreditProfile(req.params.id);
  res.status(200).json({ success: true, data: profile });
});

/**
 * @swagger
 * /customers/{id}/improvement-summary:
 *   get:
 *     summary: Get credit improvement summary with prioritized actions
 *     tags: [Credit Profile]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Improvement summary
 */
const getImprovementSummary = asyncHandler(async (req, res) => {
  const summary = await creditProfileService.getImprovementSummary(req.params.id);
  res.status(200).json({ success: true, data: summary });
});

module.exports = {
  getCreditProfile,
  getImprovementSummary,
};
