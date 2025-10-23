const express = require('express');
const router = express.Router();
const { customerAuth } = require('../middleware/auth');
const { Cart, CartItem, Product, ProductStore } = require('../models');

// get cart
router.get('/', customerAuth, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ where: { customer_id: req.customer.id }, include: [{ model: CartItem, include: [Product] }] });
    res.json(cart);
  } catch (err) { next(err); }
});

// add/update item
router.post('/add', customerAuth, async (req, res, next) => {
  try {
    const { product_id, store_id, quantity } = req.body;
    if (!product_id || !store_id || !quantity) return res.status(400).json({ message: 'Missing fields' });
    const cart = await Cart.findOne({ where: { customer_id: req.customer.id } });
    // validate product-store mapping & stock
    const mapping = await ProductStore.findOne({ where: { product_id, store_id } });
    if (!mapping) return res.status(400).json({ message: 'Product not available at store' });
    if (mapping.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });
    // price snapshot
    const price_snapshot = mapping.price || (await Product.findByPk(product_id)).price;
    let item = await CartItem.findOne({ where: { cart_id: cart.id, product_id, store_id } });
    if (item) {
      item.quantity = quantity;
      item.price_snapshot = price_snapshot;
      await item.save();
    } else {
      item = await CartItem.create({ cart_id: cart.id, product_id, store_id, quantity, price_snapshot });
    }
    res.json(item);
  } catch (err) { next(err); }
});

// remove item
router.delete('/item/:id', customerAuth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const cart = await Cart.findOne({ where: { customer_id: req.customer.id } });
    const item = await CartItem.findOne({ where: { id, cart_id: cart.id } });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    await item.destroy();
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
