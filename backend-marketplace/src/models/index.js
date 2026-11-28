const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Product = require('./Product');

const Role = sequelize.define('Role', {
  name: { type: DataTypes.STRING(20), primaryKey: true },
}, { timestamps: false });

const User = sequelize.define('User', {
  nombre: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING(161), allowNull: false },
});

const Category = sequelize.define('Category', {
  nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true },
});

const Session = sequelize.define('Session', {
  tokenHash: { type: DataTypes.STRING(64), primaryKey: true },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
}, { timestamps: false, indexes: [{ fields: ['expiresAt'] }] });

const Purchase = sequelize.define('Purchase', {
  producto: { type: DataTypes.STRING(120), allowNull: false },
  precioUnitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  cantidad: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  total: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
});

User.belongsTo(Role, { foreignKey: { name: 'RoleName', allowNull: false } });
Session.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
Product.belongsTo(Category, { onDelete: 'SET NULL' });
Purchase.belongsTo(Product, { onDelete: 'SET NULL' });
Purchase.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: 'RESTRICT' });

async function initializeDatabase() {
  await sequelize.sync();
  await Role.findOrCreate({ where: { name: 'CUSTOMER' } });
  await Role.findOrCreate({ where: { name: 'ADMIN' } });
}

module.exports = { sequelize, initializeDatabase, User, Category, Product, Session, Purchase };
