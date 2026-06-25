const Joi = require('joi');

const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const MOBILE_PATTERN = /^\d{10}$/;

const createCustomerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  mobile: Joi.string().trim().pattern(MOBILE_PATTERN).required().messages({
    'string.pattern.base': 'Mobile must be exactly 10 digits',
  }),
  pan: Joi.string().trim().uppercase().pattern(PAN_PATTERN).required().messages({
    'string.pattern.base': 'PAN must match format: ABCDE1234F',
  }),
});

const updateCustomerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  email: Joi.string().trim().email(),
  mobile: Joi.string().trim().pattern(MOBILE_PATTERN).messages({
    'string.pattern.base': 'Mobile must be exactly 10 digits',
  }),
  pan: Joi.string().trim().uppercase().pattern(PAN_PATTERN).messages({
    'string.pattern.base': 'PAN must match format: ABCDE1234F',
  }),
})
  .min(1)
  .messages({
    'object.min': 'At least one field is required for update',
  });

const creditScoreSchema = Joi.object({
  cibil_score: Joi.number().integer().min(300).max(900).required(),
  score_fetched_at: Joi.date().iso().optional().default(() => new Date()),
});

const createCreditGapSchema = Joi.object({
  gap_type: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().min(5).max(1000).required(),
  estimated_score_gain: Joi.number().integer().min(1).max(200).required(),
});

const createOfferSchema = Joi.object({
  loan_amount: Joi.number().positive().precision(2).required(),
  interest_rate: Joi.number().positive().max(100).precision(2).required(),
  tenure_months: Joi.number().integer().min(1).max(360).required(),
  min_score_required: Joi.number().integer().min(300).max(900).required(),
});

const updateOfferStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'active', 'disbursed').required(),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).required(),
});

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
}).options({ convert: true });

module.exports = {
  PAN_PATTERN,
  MOBILE_PATTERN,
  createCustomerSchema,
  updateCustomerSchema,
  creditScoreSchema,
  createCreditGapSchema,
  createOfferSchema,
  updateOfferStatusSchema,
  loginSchema,
  idParamSchema,
};
