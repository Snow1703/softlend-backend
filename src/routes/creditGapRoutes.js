const express = require('express');
const creditGapController = require('../controllers/creditGapController');
const validate = require('../middleware/validate');
const { createCreditGapSchema, idParamSchema } = require('../validators');

const router = express.Router();

router.post(
  '/:id/credit-gaps',
  validate(idParamSchema, 'params'),
  validate(createCreditGapSchema),
  creditGapController.createCreditGap
);
router.get(
  '/:id/credit-gaps',
  validate(idParamSchema, 'params'),
  creditGapController.getCreditGaps
);

module.exports = router;
