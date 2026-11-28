const express = require('express');
const cors = require('cors');
const { UniqueConstraintError } = require('sequelize');
const { Category } = require('./models');
const { allowRoles } = require('./auth');

const app = express();
const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:3000')
  .split(',').map(origin => origin.trim()).filter(Boolean);

if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    if (!origin || origins.includes(origin)) return callback(null, Boolean(origin));
    return callback(Object.assign(new Error('Origen no permitido.'), { status: 403 }));
  },
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '32kb' }));
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/purchases', require('./routes/purchases'));
app.get('/api/categories', allowRoles('CUSTOMER', 'ADMIN'), async (_req, res) => {
  res.json(await Category.findAll({ order: [['nombre', 'ASC']] }));
});

app.use((_req, res) => res.status(404).json({ message: 'Ruta no encontrada.' }));
app.use((error, _req, res, _next) => {
  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({ message: 'Ya existe una cuenta con ese correo.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo de la solicitud debe ser JSON válido.' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error.name, error.original?.code ?? '');
  return res.status(500).json({ message: 'No pudimos completar la solicitud.' });
});

module.exports = app;
