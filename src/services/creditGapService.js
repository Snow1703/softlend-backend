const { CreditGap } = require('../models');
const AppError = require('../utils/AppError');
const customerService = require('./customerService');

const createCreditGap = async (customerId, data) => {
  await customerService.getCustomerById(customerId);

  return CreditGap.create({
    ...data,
    customer_id: customerId,
    status: 'open',
  });
};

const getCreditGapsByCustomer = async (customerId) => {
  await customerService.getCustomerById(customerId);

  return CreditGap.findAll({
    where: { customer_id: customerId },
    order: [['created_at', 'DESC']],
  });
};

const resolveCreditGap = async (gapId) => {
  const gap = await CreditGap.findByPk(gapId);
  if (!gap) {
    throw new AppError('Credit gap not found', 404);
  }

  if (gap.status === 'resolved') {
    throw new AppError('Credit gap is already resolved', 400);
  }

  await gap.update({
    status: 'resolved',
    resolved_at: new Date(),
  });

  return gap;
};

module.exports = {
  createCreditGap,
  getCreditGapsByCustomer,
  resolveCreditGap,
};
