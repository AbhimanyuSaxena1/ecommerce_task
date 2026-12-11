const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/products (Public - supports search, category, featured, latest)
router.get('/', async (req, res, next) => {
  try {
    const { search, category, featured, limit } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (category && category.trim() && category.toLowerCase() !== 'all') {
      filter.category = category.trim();
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    let query = Product.find(filter).sort({ createdAt: -1 });
    if (limit && Number(limit) > 0) {
      query = query.limit(Number(limit));
    }

    const products = await query;
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id (Public)
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID format.' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
});

// POST /api/products (Admin only)
router.post('/', protect, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { name, description, price, stock, image, category, isFeatured } = req.body;

    if (!name || !description || price === undefined || stock === undefined || !image) {
      return res.status(400).json({
        message: 'Name, description, price, stock, and image are required.',
      });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      stock: Number(stock),
      image: image.trim(),
      category: category?.trim() || 'Essentials',
      isFeatured: Boolean(isFeatured),
    });

    res.status(201).json({ message: 'Product created.', product });
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id (Admin only)
router.put('/:id', protect, authorizeRoles('admin'), async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID format.' });
    }

    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.description !== undefined) updates.description = String(req.body.description).trim();
    if (req.body.price !== undefined) updates.price = Number(req.body.price);
    if (req.body.stock !== undefined) updates.stock = Number(req.body.stock);
    if (req.body.image !== undefined) updates.image = String(req.body.image).trim();
    if (req.body.category !== undefined) updates.category = String(req.body.category).trim();
    if (req.body.isFeatured !== undefined) updates.isFeatured = Boolean(req.body.isFeatured);

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ message: 'Product updated.', product });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id (Admin only)
router.delete('/:id', protect, authorizeRoles('admin'), async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID format.' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ message: 'Product deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;