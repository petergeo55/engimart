const Category = require('../models/Category');

const getCategories = async (req, res, next) => {
  try { res.json(await Category.find().sort({ name: 1 })); } catch (e) { next(e); }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, icon } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    if (await Category.findOne({ name })) return res.status(400).json({ message: 'Category already exists' });
    res.status(201).json(await Category.create({ name, icon }));
  } catch (e) { next(e); }
};

const updateCategory = async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cat) return res.status(404).json({ message: 'Not found' });
    res.json(cat);
  } catch (e) { next(e); }
};

const deleteCategory = async (req, res, next) => {
  try {
    if (!await Category.findByIdAndDelete(req.params.id)) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
