const { createHash, randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { Op } = require('sequelize');
const { Session, User } = require('./models');

const deriveKey = promisify(scrypt);
const sessionSeconds = 7 * 24 * 60 * 60;

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt, 64);
  return salt + ':' + key.toString('hex');
}

async function verifyPassword(password, passwordHash) {
  const [salt, key] = passwordHash?.split(':') ?? ['f'.repeat(32), '0'.repeat(128)];
  const candidate = await deriveKey(password, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(key, 'hex'));
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function createSession(user) {
  const now = new Date();
  const token = randomBytes(32).toString('base64url');
  await Session.destroy({ where: { expiresAt: { [Op.lte]: now } } });
  await Session.create({
    tokenHash: hashToken(token),
    UserId: user.id,
    expiresAt: new Date(now.getTime() + sessionSeconds * 1000),
  });
  return { token, maxAge: sessionSeconds, user: publicUser(user) };
}

function publicUser(user) {
  return { id: user.id, nombre: user.nombre, email: user.email, role: user.RoleName };
}

function allowRoles(...roles) {
  return async (req, res, next) => {
    const token = req.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43})$/i)?.[1];
    if (!token) return res.status(401).json({ message: 'Inicia sesión para continuar.' });

    const session = await Session.findOne({
      where: { tokenHash: hashToken(token), expiresAt: { [Op.gt]: new Date() } },
      include: { model: User, attributes: ['id', 'nombre', 'email', 'RoleName'] },
    });

    if (!session) return res.status(401).json({ message: 'Tu sesión ha caducado.' });
    if (!roles.includes(session.User.RoleName)) {
      return res.status(403).json({ message: 'Tu rol no permite realizar esta acción.' });
    }

    req.user = session.User;
    req.session = session;
    return next();
  };
}

module.exports = { hashPassword, verifyPassword, createSession, publicUser, allowRoles };
