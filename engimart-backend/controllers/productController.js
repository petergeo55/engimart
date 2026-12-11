const Product = require('../models/Product');

const getProducts = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (search) query.$text = { $search: search };
    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(query).populate('category', 'name icon').populate('vendor', 'name email').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      Product.countDocuments(query),
    ]);
    res.json({ products, page: Number(page), pages: Math.ceil(total / Number(limit)), total });
  } catch (e) { next(e); }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name icon').populate('vendor', 'name email');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (e) { next(e); }
};

const getProductsByCategory = async (req, res, next) => {
  try {
    const products = await Product.find({ category: req.params.categoryId, isActive: true }).populate('category', 'name icon').populate('vendor', 'name email').sort({ createdAt: -1 });
    res.json({ products, total: products.length });
  } catch (e) { next(e); }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, price, category } = req.body;
    if (!name || !price || !category) return res.status(400).json({ message: 'Name, price and category are required' });
    const product = await Product.create({ ...req.body, vendor: req.user._id });
    await product.populate('category', 'name icon');
    res.status(201).json(product);
  } catch (e) { next(e); }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.vendor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category', 'name icon');
    res.json(updated);
  } catch (e) { next(e); }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.vendor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (e) { next(e); }
};

const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ vendor: req.user._id }).populate('category', 'name icon').sort({ createdAt: -1 });
    res.json({ products, total: products.length });
  } catch (e) { next(e); }
};

const addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) return res.status(400).json({ message: 'Rating and comment are required' });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const already = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
    if (already) return res.status(400).json({ message: 'You already reviewed this product' });

    product.reviews.push({ user: req.user._id, name: req.user.name, rating: Number(rating), comment: comment.trim() });
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length;
    await product.save();
    res.status(201).json({ message: 'Review added' });
  } catch (e) { next(e); }
};

module.exports = { getProducts, getProductById, getProductsByCategory, createProduct, updateProduct, deleteProduct, getMyProducts, addReview };
