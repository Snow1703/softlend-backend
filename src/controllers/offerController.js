const asyncHandler = require('../utils/asyncHandler');
const offerService = require('../services/offerService');

/**
 * @swagger
 * /customers/{id}/offers:
 *   post:
 *     summary: Create a loan offer for a customer
 *     tags: [Loan Offers]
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
 *             required: [loan_amount, interest_rate, tenure_months, min_score_required]
 *             properties:
 *               loan_amount:
 *                 type: number
 *               interest_rate:
 *                 type: number
 *               tenure_months:
 *                 type: integer
 *               min_score_required:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Offer created
 *   get:
 *     summary: Get all offers for a customer
 *     tags: [Loan Offers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of offers
 */
const createOffer = asyncHandler(async (req, res) => {
  const offer = await offerService.createOffer(req.params.id, req.body);
  res.status(201).json({ success: true, data: offer });
});

const getOffers = asyncHandler(async (req, res) => {
  const offers = await offerService.getOffersByCustomer(req.params.id);
  res.status(200).json({ success: true, data: offers });
});

/**
 * @swagger
 * /offers/{id}/status:
 *   patch:
 *     summary: Update offer status (pending → active → disbursed)
 *     tags: [Loan Offers]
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
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, active, disbursed]
 *     responses:
 *       200:
 *         description: Offer status updated
 *       400:
 *         description: Invalid transition or score requirement not met
 */
const updateOfferStatus = asyncHandler(async (req, res) => {
  const offer = await offerService.updateOfferStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: offer });
});

/**
 * @swagger
 * /offers/{id}/emi:
 *   get:
 *     summary: Calculate EMI for a loan offer
 *     tags: [Loan Offers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: EMI calculation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EmiResponse'
 */
const calculateEmi = asyncHandler(async (req, res) => {
  const emi = await offerService.calculateOfferEmi(req.params.id);
  res.status(200).json({ success: true, data: emi });
});

module.exports = {
  createOffer,
  getOffers,
  updateOfferStatus,
  calculateEmi,
};
