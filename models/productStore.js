const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('product_store', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    product_id: { type: DataTypes.INTEGER.UNSIGNED },
    store_id: { type: DataTypes.INTEGER.UNSIGNED },
    stock: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
    price: { type: DataTypes.DECIMAL(12,2) } // allow price override per store
  }, { timestamps: false });
};
