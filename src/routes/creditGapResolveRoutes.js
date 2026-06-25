const express = require('express');
const creditGapController = require('../controllers/creditGapController');
const validate = require('../middleware/validate');
const { idParamSchema } = require('../validators');

const router = express.Router();

router.patch(
  '/:id/resolve',
  validate(idParamSchema, 'params'),
  creditGapController.resolveCreditGap
);

module.exports = router;
