const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SoftLend Credit Profile & Loan Offer Management API',
      version: '1.0.0',
      description:
        'Production-ready FinTech backend for customer management, credit profiles, loan offers, and EMI calculations.',
      contact: {
        name: 'SoftLend API Support',
        email: 'support@softlend.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}/api/v1`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: {
              type: 'array',
              items: { type: 'string' },
            },
          },
        },
        Customer: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', example: 'john@example.com' },
            mobile: { type: 'string', example: '9876543210' },
            pan: { type: 'string', example: 'ABCDE1234F' },
            cibil_score: { type: 'integer', nullable: true, example: 720 },
            score_fetched_at: { type: 'string', format: 'date-time', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreditGap: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            customer_id: { type: 'integer', example: 1 },
            gap_type: { type: 'string', example: 'high_credit_utilization' },
            description: { type: 'string', example: 'Credit utilization above 30%' },
            estimated_score_gain: { type: 'integer', example: 25 },
            status: { type: 'string', enum: ['open', 'resolved'], example: 'open' },
            resolved_at: { type: 'string', format: 'date-time', nullable: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Offer: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            customer_id: { type: 'integer', example: 1 },
            loan_amount: { type: 'number', example: 500000 },
            interest_rate: { type: 'number', example: 12.5 },
            tenure_months: { type: 'integer', example: 36 },
            min_score_required: { type: 'integer', example: 700 },
            status: {
              type: 'string',
              enum: ['pending', 'active', 'disbursed'],
              example: 'pending',
            },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        EmiResponse: {
          type: 'object',
          properties: {
            offer_id: { type: 'integer', example: 1 },
            loan_amount: { type: 'number', example: 500000 },
            interest_rate: { type: 'number', example: 12.5 },
            tenure_months: { type: 'integer', example: 36 },
            monthly_emi: { type: 'number', example: 16733.33 },
            total_payment: { type: 'number', example: 602399.88 },
            total_interest: { type: 'number', example: 102399.88 },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
