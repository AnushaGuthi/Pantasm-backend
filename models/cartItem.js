const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('cart_item', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    cart_id: { type: DataTypes.INTEGER.UNSIGNED },
    product_id: { type: DataTypes.INTEGER.UNSIGNED },
    store_id: { type: DataTypes.INTEGER.UNSIGNED },
    quantity: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 1 },
    price_snapshot: { type: DataTypes.DECIMAL(12,2) } // store price at add time
  });
};
