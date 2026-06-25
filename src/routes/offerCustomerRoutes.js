const express = require('express');
const offerController = require('../controllers/offerController');
const validate = require('../middleware/validate');
const { createOfferSchema, updateOfferStatusSchema, idParamSchema } = require('../validators');

const router = express.Router();

router.post(
  '/:id/offers',
  validate(idParamSchema, 'params'),
  validate(createOfferSchema),
  offerController.createOffer
);
router.get('/:id/offers', validate(idParamSchema, 'params'), offerController.getOffers);

module.exports = router;
