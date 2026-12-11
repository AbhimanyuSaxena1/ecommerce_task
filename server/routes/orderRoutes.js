const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders (Authenticated customer places an order)
router.post('/', protect, authorizeRoles('customer'), async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const { fullName, phone, addressLine, city, postalCode } = shippingAddress || {};
    if (!fullName || !phone || !addressLine || !city || !postalCode) {
      return res.status(400).json({
        message: 'Complete shipping address (fullName, phone, addressLine, city, postalCode) is required.',
      });
    }

    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!item.productId || !mongoose.Types.ObjectId.isValid(item.productId) || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Invalid item or quantity in cart.' });
      }

      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.name || item.productId}` });
      }

      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Only ${product.stock} available.`,
        });
      }

      verifiedItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: qty,
        image: product.image,
      });

      totalAmount += product.price * qty;
    }

    // Deduct stock atomically per item
    for (const vItem of verifiedItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: vItem.product, stock: { $gte: vItem.quantity } },
        { $inc: { stock: -vItem.quantity } },
        { new: true }
      );
      if (!updated) {
        return res.status(409).json({
          message: `Stock changed while placing order for "${vItem.name}". Please retry.`,
        });
      }
    }

    const order = await Order.create({
      user: req.user._id,
      items: verifiedItems,
      shippingAddress: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine: addressLine.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
      },
      totalAmount,
      status: 'Pending',
    });

    res.status(201).json({ message: 'Order placed successfully.', order });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/my (Authenticated user's orders)
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders (Admin only - view all customer orders)
router.get('/', protect, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id (Admin or order owner)
router.get('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID format.' });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied to this order.' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/orders/:id/confirm (Admin only - confirm order)
router.patch('/:id/confirm', protect, authorizeRoles('admin'), async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID format.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.status === 'Confirmed') {
      return res.json({ message: 'Order is already confirmed.', order });
    }

    order.status = 'Confirmed';
    order.confirmedAt = new Date();
    await order.save();

    res.json({ message: 'Order confirmed.', order });
  } catch (error) {
    next(error);
  }
});

module.exports = router;