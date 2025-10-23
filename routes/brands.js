const express = require('express');
const router = express.Router();
const { Brand } = require('../models');
const { adminAuth } = require('../middleware/auth');

// create brand (admin protected)
router.post('/', adminAuth, async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    const existing = await Brand.findOne({ where: { name } });
    if (existing) return res.status(400).json({ message: 'Brand exists' });
    const brand = await Brand.create({ name, description, created_by: req.user.id });
    res.json(brand);
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const brands = await Brand.findAll();
    res.json(brands);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const b = await Brand.findByPk(req.params.id);
    if (!b) return res.status(404).json({ message: 'Not found' });
    res.json(b);
  } catch (err) { next(err); }
});

module.exports = router;
