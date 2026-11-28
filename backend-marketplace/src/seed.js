require('dotenv').config({ quiet: true });
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { initializeDatabase, sequelize, User } = require('./models');
const { hashPassword } = require('./auth');

async function seed() {
  const accounts = ['ADMIN', 'CUSTOMER'].flatMap(role => {
    const email = process.env[role + '_EMAIL']?.trim().toLowerCase();
    const password = process.env[role + '_PASSWORD'];
    if (!email && !password) return [];
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
        || !password || password.length < 8 || password.length > 128) {
      throw new Error('Configura correo y contraseña válidos para ' + role + '.');
    }
    return [{ role, email, password }];
  });

  await initializeDatabase();
  const sql = await readFile(join(__dirname, '../sql/seed.sql'), 'utf8');

  await sequelize.transaction(async (transaction) => {
    for (const statement of sql.split(';').map(value => value.trim()).filter(Boolean)) {
      await sequelize.query(statement, { transaction });
    }
    for (const { role, email, password } of accounts) {
      const [user] = await User.findOrCreate({
        where: { email },
        defaults: {
          nombre: role === 'ADMIN' ? 'Administrador' : 'Cliente de prueba',
          passwordHash: await hashPassword(password),
          RoleName: role,
        },
        transaction,
      });
      if (user.RoleName !== role) throw new Error('El correo configurado para ' + role + ' ya pertenece a otro rol.');
    }
  });
  console.log('Datos del laboratorio preparados.');
}

seed()
  .catch(error => {
    console.error('No se pudo preparar la base:', error.original?.code ?? error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
