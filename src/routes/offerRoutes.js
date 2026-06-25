const express = require('express');
const offerController = require('../controllers/offerController');
const validate = require('../middleware/validate');
const { updateOfferStatusSchema, idParamSchema } = require('../validators');

const router = express.Router();

router.patch(
  '/:id/status',
  validate(idParamSchema, 'params'),
  validate(updateOfferStatusSchema),
  offerController.updateOfferStatus
);
router.get('/:id/emi', validate(idParamSchema, 'params'), offerController.calculateEmi);

module.exports = router;
