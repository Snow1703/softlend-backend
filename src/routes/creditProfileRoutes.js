const express = require('express');
const creditProfileController = require('../controllers/creditProfileController');
const validate = require('../middleware/validate');
const { idParamSchema } = require('../validators');

const router = express.Router();

router.get(
  '/:id/credit-profile',
  validate(idParamSchema, 'params'),
  creditProfileController.getCreditProfile
);
router.get(
  '/:id/improvement-summary',
  validate(idParamSchema, 'params'),
  creditProfileController.getImprovementSummary
);

module.exports = router;
