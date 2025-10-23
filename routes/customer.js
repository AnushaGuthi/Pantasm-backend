const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Customer, Address, Cart } = require('../models');
const { customerAuth } = require('../middleware/auth');

const jwtSecret = process.env.JWT_SECRET;
const jwtExp = process.env.JWT_EXP || '7d';

// customer register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, address } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const exist = await Customer.findOne({ where: { email } });
    if (exist) return res.status(400).json({ message: 'Email exists' });
    const hashed = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hashed, phone });
    // create default address if provided
    if (address) {
      await Address.create({ customer_id: customer.id, ...address, is_default: true });
    } else {
      // placeholder default address with null lat/lng
      await Address.create({ customer_id: customer.id, label: 'default', is_default: true });
    }
    // create empty cart
    await Cart.create({ customer_id: customer.id });
    const token = jwt.sign({ id: customer.id }, jwtSecret, { expiresIn: jwtExp });
    res.json({ token, customer: { id: customer.id, name: customer.name, email: customer.email } });
  } catch (err) { next(err); }
});

// customer login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ where: { email } });
    if (!customer) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, customer.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: customer.id }, jwtSecret, { expiresIn: jwtExp });
    res.json({ token, customer: { id: customer.id, name: customer.name, email: customer.email } });
  } catch (err) { next(err); }
});

// fetch profile
router.get('/me', customerAuth, async (req, res, next) => {
  try {
    const customer = await Customer.findByPk(req.customer.id, { include: ['addresses'] });
    res.json(customer);
  } catch (err) { next(err); }
});

// update address (id optional)
router.post('/address', customerAuth, async (req, res, next) => {
  try {
    const { id, label, address_line, city, state, country, pincode, latitude, longitude, is_default } = req.body;
    if (id) {
      const address = await Address.findByPk(id);
      if (!address) return res.status(404).json({ message: 'Address not found' });
      await address.update({ label, address_line, city, state, country, pincode, latitude, longitude, is_default });
      res.json(address);
    } else {
      const addr = await Address.create({ customer_id: req.customer.id, label, address_line, city, state, country, pincode, latitude, longitude, is_default: !!is_default });
      res.json(addr);
    }
  } catch (err) { next(err); }
});

module.exports = router;
