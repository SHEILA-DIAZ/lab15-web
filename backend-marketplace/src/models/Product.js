const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

module.exports = sequelize.define('Product', {
  nombre: { type: DataTypes.STRING(120), allowNull: false },
  precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  ImageUrl: { type: DataTypes.STRING(2048), allowNull: true },
});
