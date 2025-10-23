const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('address', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER.UNSIGNED },
    label: { type: DataTypes.STRING },
    address_line: { type: DataTypes.STRING },
    city: { type: DataTypes.STRING },
    state: { type: DataTypes.STRING },
    country: { type: DataTypes.STRING },
    pincode: { type: DataTypes.STRING },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    is_default: { type: DataTypes.BOOLEAN, defaultValue: false }
  });
};
