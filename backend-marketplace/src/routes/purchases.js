const { Router } = require('express');
const { allowRoles } = require('../auth');
const { sequelize, Product, Purchase } = require('../models');
const { badRequest, positiveInt } = require('../validation');

const router = Router();
router.use(allowRoles('CUSTOMER', 'ADMIN'));

router.post('/', async (req, res) => {
  const id = positiveInt(req.body?.productId, 'El ID del producto');
  const cantidad = positiveInt(req.body?.cantidad, 'La cantidad');
  if (cantidad > 99) throw badRequest('El máximo por compra es 99 unidades.');

  const purchase = await sequelize.transaction(async (transaction) => {
    const product = await Product.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!product) return null;
    const priceInCents = Math.round(Number(product.precio) * 100);
    return Purchase.create({
      ProductId: product.id,
      UserId: req.user.id,
      producto: product.nombre,
      precioUnitario: product.precio,
      cantidad,
      total: (priceInCents * cantidad / 100).toFixed(2),
    }, { transaction });
  });

  if (!purchase) return res.status(404).json({ message: 'El producto ya no está disponible.' });
  return res.status(201).json(purchase);
});

module.exports = router;
