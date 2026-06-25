'use strict';

module.exports = (sequelize, DataTypes) => {
  const CreditGap = sequelize.define(
    'CreditGap',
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
      gap_type: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      estimated_score_gain: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('open', 'resolved'),
        allowNull: false,
        defaultValue: 'open',
      },
      resolved_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'credit_gaps',
      underscored: true,
    }
  );

  CreditGap.associate = (models) => {
    CreditGap.belongsTo(models.Customer, {
      foreignKey: 'customer_id',
      as: 'customer',
    });
  };

  return CreditGap;
};
