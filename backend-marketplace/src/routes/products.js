const { Router } = require('express');
const { allowRoles } = require('../auth');
const products = require('../controllers/product.controller');

const router = Router();
const readers = allowRoles('CUSTOMER', 'ADMIN');
const admin = allowRoles('ADMIN');

router.get('/', readers, products.list);
router.get('/:id', readers, products.get);
router.post('/', admin, products.create);
router.put('/:id', admin, products.update);
router.delete('/:id', admin, products.remove);

module.exports = router;
