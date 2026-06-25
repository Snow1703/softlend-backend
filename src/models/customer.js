'use strict';

module.exports = (sequelize, DataTypes) => {
  const Customer = sequelize.define(
    'Customer',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          isEmail: true,
        },
      },
      mobile: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: true,
      },
      pan: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
      cibil_score: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      score_fetched_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'customers',
      underscored: true,
    }
  );

  Customer.associate = (models) => {
    Customer.hasMany(models.CreditGap, {
      foreignKey: 'customer_id',
      as: 'creditGaps',
    });
    Customer.hasMany(models.Offer, {
      foreignKey: 'customer_id',
      as: 'offers',
    });
  };

  return Customer;
};
