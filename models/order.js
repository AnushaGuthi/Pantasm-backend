const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('order', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER.UNSIGNED },
    total_amount: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
    status: { type: DataTypes.ENUM('CREATED','PAYMENT_PENDING','PAID','FAILED','CANCELLED'), defaultValue: 'CREATED' },
    razorpay_order_id: { type: DataTypes.STRING }
  });
};
