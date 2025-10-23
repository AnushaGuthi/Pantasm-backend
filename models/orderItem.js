const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('order_item', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    order_id: { type: DataTypes.INTEGER.UNSIGNED },
    product_id: { type: DataTypes.INTEGER.UNSIGNED },
    quantity: { type: DataTypes.INTEGER.UNSIGNED },
    price_snapshot: { type: DataTypes.DECIMAL(12,2) }
  });
};
