const express = require('express');
const router = express.Router();
const { customerAuth } = require('../middleware/auth');
const { Cart, CartItem, Order, OrderItem, ProductStore, sequelize } = require('../models');
const Razorpay = require('razorpay');
const uuid = require('uuid');

const razor = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// create order from cart
router.post('/create', customerAuth, async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const cart = await Cart.findOne({ where: { customer_id: req.customer.id }, include: [CartItem] });
    if (!cart || cart.cart_items.length === 0) return res.status(400).json({ message: 'Cart empty' });

    // compute totals & validate stock again
    let total = 0;
    for (const ci of cart.cart_items) {
      const mapping = await ProductStore.findOne({ where: { product_id: ci.product_id, store_id: ci.store_id } });
      if (!mapping || mapping.stock < ci.quantity) {
        await t.rollback(); return res.status(400).json({ message: 'Stock issue for product ' + ci.product_id });
      }
      total += parseFloat(ci.price_snapshot) * ci.quantity;
    }

    const order = await Order.create({ customer_id: req.customer.id, total_amount: total, status: 'PAYMENT_PENDING' }, { transaction: t });

    for (const ci of cart.cart_items) {
      await OrderItem.create({
        order_id: order.id,
        product_id: ci.product_id,
        quantity: ci.quantity,
        price_snapshot: ci.price_snapshot
      }, { transaction: t });

      // optionally decrement stock now or on payment success depending on your flow
      // await mapping.decrement('stock', { by: ci.quantity, transaction: t });
    }

    // create razorpay order
    const options = {
      amount: Math.round(total * 100), // paise
      currency: 'INR',
      receipt: `receipt_${order.id}_${uuid.v4().slice(0,8)}`
    };

    const rOrder = await razor.orders.create(options);

    order.razorpay_order_id = rOrder.id;
    await order.save({ transaction: t });

    // clear cart items (optional until payment success) — here we clear for simplicity
    await CartItem.destroy({ where: { cart_id: cart.id }, transaction: t });

    await t.commit();

    res.json({ order, razorpay: rOrder });
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

// verify webhook or payment signature (you must implement verify on client/server)
router.post('/verify', async (req, res, next) => {
  try {
    // implement signature verification:
    // body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const crypto = require('crypto');
    const generated_signature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');
    if (generated_signature === razorpay_signature) {
      // find order and mark paid
      const order = await Order.findOne({ where: { razorpay_order_id } });
      if (order) {
        order.status = 'PAID';
        await order.save();
      }
      res.json({ ok: true });
    } else {
      res.status(400).json({ ok: false });
    }
  } catch (err) { next(err); }
});

module.exports = router;
