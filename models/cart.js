const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('cart', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER.UNSIGNED }
  });
};
