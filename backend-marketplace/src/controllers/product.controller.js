const { Category, Product } = require('../models');
const { badRequest, positiveInt } = require('../validation');

const include = [Category];

async function productFields(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Envía los datos del producto.');
  }
  const fields = {};

  if (!partial || Object.hasOwn(body, 'nombre')) {
    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    if (!nombre || nombre.length > 120) throw badRequest('El nombre debe tener de 1 a 120 caracteres.');
    fields.nombre = nombre;
  }

  if (!partial || Object.hasOwn(body, 'precio')) {
    if (!['string', 'number'].includes(typeof body.precio)
        || !/^\d{1,8}(\.\d{1,2})?$/.test(String(body.precio)) || Number(body.precio) <= 0) {
      throw badRequest('El precio debe ser positivo y tener como máximo dos decimales.');
    }
    fields.precio = body.precio;
  }

  if (Object.hasOwn(body, 'descripcion')) {
    if (body.descripcion !== null
        && (typeof body.descripcion !== 'string' || body.descripcion.length > 2000)) {
      throw badRequest('La descripción admite hasta 2000 caracteres.');
    }
    fields.descripcion = body.descripcion?.trim() || null;
  }

  if (Object.hasOwn(body, 'CategoryId')) {
    fields.CategoryId = body.CategoryId === null ? null : positiveInt(body.CategoryId, 'La categoría');
    if (fields.CategoryId !== null && !await Category.findByPk(fields.CategoryId)) {
      throw badRequest('La categoría seleccionada no existe.');
    }
  }

  if (Object.hasOwn(body, 'ImageUrl')) {
    const value = typeof body.ImageUrl === 'string' ? body.ImageUrl.trim() : body.ImageUrl;
    const url = typeof value === 'string' && URL.canParse(value) ? new URL(value) : null;
    if (value !== null && (!url || url.protocol !== 'https:' || url.username || url.password || url.href.length > 2048)) {
      throw badRequest('La imagen debe tener una URL HTTPS válida.');
    }
    fields.ImageUrl = url?.href ?? null;
  }

  if (!Object.keys(fields).length) throw badRequest('Indica al menos un campo para actualizar.');
  return fields;
}

async function findProduct(req) {
  return Product.findByPk(positiveInt(req.params.id, 'El ID'), { include });
}

exports.list = async (req, res) => {
  const where = req.query.category === undefined
    ? {} : { CategoryId: positiveInt(req.query.category, 'La categoría') };
  res.json(await Product.findAll({ where, include, order: [['id', 'ASC']] }));
};

exports.get = async (req, res) => {
  const product = await findProduct(req);
  if (!product) return res.status(404).json({ message: 'Producto no encontrado.' });
  return res.json(product);
};

exports.create = async (req, res) => {
  const product = await Product.create(await productFields(req.body));
  await product.reload({ include });
  res.status(201).json(product);
};

exports.update = async (req, res) => {
  const product = await findProduct(req);
  if (!product) return res.status(404).json({ message: 'Producto no encontrado.' });
  await product.update(await productFields(req.body, true));
  await product.reload({ include });
  return res.json(product);
};

exports.remove = async (req, res) => {
  const deleted = await Product.destroy({ where: { id: positiveInt(req.params.id, 'El ID') } });
  if (!deleted) return res.status(404).json({ message: 'Producto no encontrado.' });
  return res.sendStatus(204);
};
