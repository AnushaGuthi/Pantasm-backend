const express = require('express');
const router = express.Router();
const { Category } = require('../models');
const { adminAuth } = require('../middleware/auth');

router.post('/', adminAuth, async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    const existing = await Category.findOne({ where: { name } });
    if (existing) return res.status(400).json({ message: 'Category exists' });
    const cat = await Category.create({ name, description });
    res.json(cat);
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const cats = await Category.findAll();
    res.json(cats);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Not found' });
    res.json(cat);
  } catch (err) { next(err); }
});

module.exports = router;
