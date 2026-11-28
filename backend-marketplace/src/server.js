require('dotenv').config({ quiet: true });
const app = require('./app');
const { initializeDatabase } = require('./models');

const port = Number(process.env.PORT || 3001);
initializeDatabase()
  .then(() => app.listen(port, '0.0.0.0', () => console.log('API lista en el puerto ' + port)))
  .catch(error => {
    console.error('Error al inicializar la API:', error.name, error.original?.code ?? error.message);
    process.exitCode = 1;
  });
