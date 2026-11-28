const { Sequelize } = require('sequelize');

if (!process.env.DATABASE_URL) {
  throw new Error('Configura DATABASE_URL con la conexión MySQL.');
}

module.exports = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'mysql',
  logging: false,
  dialectOptions: process.env.MYSQL_SSL === 'true'
    ? { ssl: { rejectUnauthorized: true } }
    : {},
});
