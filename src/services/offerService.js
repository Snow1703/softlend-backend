const { Offer } = require('../models');
const AppError = require('../utils/AppError');
const customerService = require('./customerService');
const { calculateEmi } = require('./emiService');

const VALID_STATUS_TRANSITIONS = {
  pending: ['active'],
  active: ['disbursed'],
  disbursed: [],
};

const createOffer = async (customerId, data) => {
  await customerService.getCustomerById(customerId);

  return Offer.create({
    ...data,
    customer_id: customerId,
    status: 'pending',
  });
};

const getOffersByCustomer = async (customerId) => {
  await customerService.getCustomerById(customerId);

  return Offer.findAll({
    where: { customer_id: customerId },
    order: [['created_at', 'DESC']],
  });
};

const getOfferById = async (offerId) => {
  const offer = await Offer.findByPk(offerId);
  if (!offer) {
    throw new AppError('Offer not found', 404);
  }
  return offer;
};

const updateOfferStatus = async (offerId, newStatus) => {
  const offer = await getOfferById(offerId);
  const currentStatus = offer.status;

  if (currentStatus === newStatus) {
    throw new AppError(`Offer is already in '${newStatus}' status`, 400);
  }

  const allowedTransitions = VALID_STATUS_TRANSITIONS[currentStatus];
  if (!allowedTransitions.includes(newStatus)) {
    throw new AppError(
      `Invalid status transition from '${currentStatus}' to '${newStatus}'. Allowed: ${allowedTransitions.join(', ') || 'none'}`,
      400
    );
  }

  if (newStatus === 'active') {
    const customer = await customerService.getCustomerById(offer.customer_id);

    if (!customer.cibil_score) {
      throw new AppError(
        'Cannot activate offer: customer does not have a credit score',
        400
      );
    }

    if (customer.cibil_score < offer.min_score_required) {
      throw new AppError(
        `Cannot activate offer: customer score (${customer.cibil_score}) is below minimum required (${offer.min_score_required})`,
        400
      );
    }
  }

  await offer.update({ status: newStatus });
  return offer;
};

const calculateOfferEmi = async (offerId) => {
  const offer = await getOfferById(offerId);

  const emiResult = calculateEmi(
    parseFloat(offer.loan_amount),
    parseFloat(offer.interest_rate),
    offer.tenure_months
  );

  return {
    offer_id: offer.id,
    loan_amount: parseFloat(offer.loan_amount),
    interest_rate: parseFloat(offer.interest_rate),
    tenure_months: offer.tenure_months,
    status: offer.status,
    ...emiResult,
  };
};

module.exports = {
  createOffer,
  getOffersByCustomer,
  getOfferById,
  updateOfferStatus,
  calculateOfferEmi,
};
