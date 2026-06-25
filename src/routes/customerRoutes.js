const express = require('express');
const customerController = require('../controllers/customerController');
const validate = require('../middleware/validate');
const {
  createCustomerSchema,
  updateCustomerSchema,
  creditScoreSchema,
  idParamSchema,
} = require('../validators');

const router = express.Router();

router.post('/', validate(createCustomerSchema), customerController.createCustomer);
router.get('/', customerController.getCustomers);
router.get('/:id', validate(idParamSchema, 'params'), customerController.getCustomer);
router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateCustomerSchema),
  customerController.updateCustomer
);
router.delete('/:id', validate(idParamSchema, 'params'), customerController.deleteCustomer);
router.post(
  '/:id/credit-score',
  validate(idParamSchema, 'params'),
  validate(creditScoreSchema),
  customerController.updateCreditScore
);

module.exports = router;
