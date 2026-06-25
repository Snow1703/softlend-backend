'use strict';

module.exports = (sequelize, DataTypes) => {
  const Offer = sequelize.define(
    'Offer',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      customer_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      loan_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
      },
      interest_rate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
      },
      tenure_months: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      min_score_required: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('pending', 'active', 'disbursed'),
        allowNull: false,
        defaultValue: 'pending',
      },
    },
    {
      tableName: 'offers',
      underscored: true,
    }
  );

  Offer.associate = (models) => {
    Offer.belongsTo(models.Customer, {
      foreignKey: 'customer_id',
      as: 'customer',
    });
  };

  return Offer;
};
