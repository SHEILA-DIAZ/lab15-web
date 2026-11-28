const { Router } = require('express');
const { rateLimit } = require('express-rate-limit');
const { User } = require('../models');
const { allowRoles, createSession, hashPassword, publicUser, verifyPassword } = require('../auth');
const { badRequest } = require('../validation');

const router = Router();
const sessionRequired = allowRoles('CUSTOMER', 'ADMIN');
const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Demasiados intentos. Intenta de nuevo en unos minutos.' },
});

function credentials(body = {}) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body?.password;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw badRequest('Escribe un correo electrónico válido.');
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw badRequest('La contraseña debe tener entre 8 y 128 caracteres.');
  }
  return { email, password };
}

router.post('/register', authLimit, async (req, res) => {
  const { email, password } = credentials(req.body);
  const nombre = typeof req.body.nombre === 'string' ? req.body.nombre.trim() : '';
  if (nombre.length < 2 || nombre.length > 120) throw badRequest('Escribe tu nombre completo.');
  const user = await User.create({
    nombre, email, passwordHash: await hashPassword(password), RoleName: 'CUSTOMER',
  });
  res.status(201).json(await createSession(user));
});

router.post('/login', authLimit, async (req, res) => {
  const { email, password } = credentials(req.body);
  const user = await User.findOne({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash);
  if (!valid || !user) return res.status(401).json({ message: 'Correo o contraseña incorrectos.' });
  return res.json(await createSession(user));
});

router.get('/me', sessionRequired, (req, res) => res.json(publicUser(req.user)));

router.post('/logout', sessionRequired, async (req, res) => {
  await req.session.destroy();
  res.sendStatus(204);
});

module.exports = router;
