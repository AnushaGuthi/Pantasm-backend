const express = require('express');
const router = express.Router();
const { Store, Product, ProductStore } = require('../models');
const { adminAuth } = require('../middleware/auth');
const { sequelize } = require('../models');

// create store
router.post('/', adminAuth, async (req, res, next) => {
  try {
    const { name, code, contact, address_line, city, state, country, pincode, latitude, longitude } = req.body;
    if (!name || !code) return res.status(400).json({ message: 'Name & code required' });
    const existing = await Store.findOne({ where: { code } });
    if (existing) return res.status(400).json({ message: 'Store code exists' });
    const store = await Store.create({ name, code, contact, address_line, city, state, country, pincode, latitude, longitude });
    res.json(store);
  } catch (err) { next(err); }
});

// get all stores
router.get('/', async (req, res, next) => {
  try {
    const stores = await Store.findAll();
    res.json(stores);
  } catch (err) { next(err); }
});

// get store by id with products
router.get('/:id', async (req, res, next) => {
  try {
    const s = await Store.findByPk(req.params.id, {
      include: [{ model: Product, through: { attributes: ['stock', 'price'] } }]
    });
    if (!s) return res.status(404).json({ message: 'Not found' });
    res.json(s);
  } catch (err) { next(err); }
});

/**
 * Nearby stores endpoint (Haversine) expects query: lat, lon, radius_km (optional default 5)
 * returns sorted by distance with distance_km
 */
router.get('/nearby', async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lon = parseFloat(req.query.lon);
    const radiusKm = parseFloat(req.query.radius_km || 5);

    if (isNaN(lat) || isNaN(lon)) return res.status(400).json({ message: 'lat and lon are required' });

    const query = `
      SELECT id, name, address_line, city, state, country, latitude, longitude,
      (6371 * acos( cos( radians(:lat) ) * cos( radians( latitude ) ) * cos( radians( longitude ) - radians(:lon) ) + sin( radians(:lat) ) * sin( radians( latitude ) ) ) ) AS distance_km
      FROM stores
      HAVING distance_km <= :radius
      ORDER BY distance_km ASC
      LIMIT 100;
    `;

    const [results] = await sequelize.query(query, {
      replacements: { lat, lon, radius: radiusKm }
    });
    res.json(results);
  } catch (err) { next(err); }
});

module.exports = router;
