const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('product_category', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    product_id: { type: DataTypes.INTEGER.UNSIGNED },
    category_id: { type: DataTypes.INTEGER.UNSIGNED }
  }, { timestamps: false });
};
