const asyncHandler = require('../utils/asyncHandler');
const creditGapService = require('../services/creditGapService');

/**
 * @swagger
 * /customers/{id}/credit-gaps:
 *   post:
 *     summary: Create a credit gap for a customer
 *     tags: [Credit Gaps]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [gap_type, description, estimated_score_gain]
 *             properties:
 *               gap_type:
 *                 type: string
 *               description:
 *                 type: string
 *               estimated_score_gain:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Credit gap created
 *   get:
 *     summary: Get all credit gaps for a customer
 *     tags: [Credit Gaps]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of credit gaps
 */
const createCreditGap = asyncHandler(async (req, res) => {
  const gap = await creditGapService.createCreditGap(req.params.id, req.body);
  res.status(201).json({ success: true, data: gap });
});

const getCreditGaps = asyncHandler(async (req, res) => {
  const gaps = await creditGapService.getCreditGapsByCustomer(req.params.id);
  res.status(200).json({ success: true, data: gaps });
});

/**
 * @swagger
 * /credit-gaps/{id}/resolve:
 *   patch:
 *     summary: Resolve a credit gap
 *     tags: [Credit Gaps]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Credit gap resolved
 *       400:
 *         description: Already resolved
 */
const resolveCreditGap = asyncHandler(async (req, res) => {
  const gap = await creditGapService.resolveCreditGap(req.params.id);
  res.status(200).json({ success: true, data: gap });
});

module.exports = {
  createCreditGap,
  getCreditGaps,
  resolveCreditGap,
};
