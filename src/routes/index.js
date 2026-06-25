const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('../../config/swagger');
const authenticate = require('../middleware/auth');
const authRoutes = require('./authRoutes');
const customerRoutes = require('./customerRoutes');
const creditGapRoutes = require('./creditGapRoutes');
const creditGapResolveRoutes = require('./creditGapResolveRoutes');
const creditProfileRoutes = require('./creditProfileRoutes');
const offerCustomerRoutes = require('./offerCustomerRoutes');
const offerRoutes = require('./offerRoutes');

const router = express.Router();

router.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'SoftLend API Docs',
}));

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SoftLend API is running',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);

router.use(authenticate);

router.use('/customers', customerRoutes);
router.use('/customers', creditGapRoutes);
router.use('/customers', creditProfileRoutes);
router.use('/customers', offerCustomerRoutes);
router.use('/credit-gaps', creditGapResolveRoutes);
router.use('/offers', offerRoutes);

router.use((req, res, next) => {
  const AppError = require('../utils/AppError');
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

module.exports = router;
