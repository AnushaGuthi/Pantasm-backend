const jwt = require('jsonwebtoken');
const { User, Customer } = require('../models');

const jwtSecret = process.env.JWT_SECRET;

async function adminAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: 'No token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(401).json({ message: 'Invalid token' });
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

async function customerAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: 'No token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, jwtSecret);
    const customer = await Customer.findByPk(payload.id);
    if (!customer) return res.status(401).json({ message: 'Invalid token' });
    req.customer = customer;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { adminAuth, customerAuth };
