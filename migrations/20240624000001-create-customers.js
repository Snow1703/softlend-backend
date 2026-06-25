'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('customers', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      mobile: {
        type: Sequelize.STRING(10),
        allowNull: false,
        unique: true,
      },
      pan: {
        type: Sequelize.STRING(10),
        allowNull: false,
      },
      cibil_score: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
      },
      score_fetched_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('customers', ['mobile'], {
      unique: true,
      name: 'customers_mobile_unique',
    });
    await queryInterface.addIndex('customers', ['pan'], {
      name: 'customers_pan_idx',
    });
    await queryInterface.addIndex('customers', ['email'], {
      name: 'customers_email_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('customers');
  },
};
