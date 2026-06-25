const AppError = require('../utils/AppError');

const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => detail.message.replace(/"/g, ''));
      return next(new AppError(messages.join(', '), 400, messages));
    }

    req[property] = value;
    next();
  };
};

module.exports = validate;
