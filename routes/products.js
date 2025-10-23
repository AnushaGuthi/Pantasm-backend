const express = require('express');
const router = express.Router();
const { Product, Brand, Category, ProductCategory, ProductStore, Store, sequelize } = require('../models');
const { adminAuth } = require('../middleware/auth');
const { Op } = require('sequelize');

// create product: require brand id and categories array
router.post('/', adminAuth, async (req, res, next) => {
  try {
    const { name, sku, description, price, status, images, brand_id, category_ids } = req.body;
    if (!name || !sku || !price || !brand_id || !Array.isArray(category_ids) || category_ids.length === 0) {
      return res.status(400).json({ message: 'Missing required fields: name, sku, price, brand_id, category_ids' });
    }
    // validate brand
    const brand = await Brand.findByPk(brand_id);
    if (!brand) return res.status(400).json({ message: 'Brand not found' });
    // validate categories
    const cats = await Category.findAll({ where: { id: { [Op.in]: category_ids } } });
    if (cats.length !== category_ids.length) return res.status(400).json({ message: 'Some categories invalid' });
    // create product
    const product = await Product.create({ name, sku, description, price, status: status || 'ACTIVE', images: images || [], brand_id });
    // associations
    await Promise.all(category_ids.map(cid => ProductCategory.create({ product_id: product.id, category_id: cid })));
    res.json(product);
  } catch (err) { next(err); }
});

// get all products with brand & categories + search/filter
router.get('/', async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    const where = {};
    if (q) {
      where[Op.or] = [
        { name: { [Op.like]: `%${q}%` } },
        { description: { [Op.like]: `%${q}%` } },
        { sku: { [Op.like]: `%${q}%` } }
      ];
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [
        { model: Brand },
        { model: Category }
      ],
      offset,
      limit: parseInt(limit),
      order: [['created_at','DESC']]
    });
    res.json({ total: count, page: parseInt(page), limit: parseInt(limit), products: rows });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const p = await Product.findByPk(req.params.id, { include: [Brand, Category] });
    if (!p) return res.status(404).json({ message: 'Not found' });
    res.json(p);
  } catch (err) { next(err); }
});

module.exports = router;
