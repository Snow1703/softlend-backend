const { Customer } = require('../models');
const AppError = require('../utils/AppError');

const createCustomer = async (data) => {
  const existing = await Customer.findOne({ where: { mobile: data.mobile } });
  if (existing) {
    throw new AppError('Mobile number already exists', 409);
  }

  return Customer.create(data);
};

const getAllCustomers = async ({ page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;

  const { count, rows } = await Customer.findAndCountAll({
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  return {
    customers: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getCustomerById = async (id) => {
  const customer = await Customer.findByPk(id);
  if (!customer) {
    throw new AppError('Customer not found', 404);
  }
  return customer;
};

const updateCustomer = async (id, data) => {
  const customer = await getCustomerById(id);

  if (data.mobile && data.mobile !== customer.mobile) {
    const existing = await Customer.findOne({ where: { mobile: data.mobile } });
    if (existing) {
      throw new AppError('Mobile number already exists', 409);
    }
  }

  await customer.update(data);
  return customer;
};

const deleteCustomer = async (id) => {
  const customer = await getCustomerById(id);
  await customer.destroy();
  return { message: 'Customer deleted successfully' };
};

const updateCreditScore = async (customerId, { cibil_score, score_fetched_at }) => {
  const customer = await getCustomerById(customerId);
  await customer.update({
    cibil_score,
    score_fetched_at: score_fetched_at || new Date(),
  });
  return customer;
};

module.exports = {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  updateCreditScore,
};
