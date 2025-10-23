const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('brand', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    created_by: { type: DataTypes.INTEGER.UNSIGNED }
  }, {
    indexes: [
      {
        unique: true,
        fields: ['name'] // you can extend scope with account_id later
      }
    ]
  });
};
