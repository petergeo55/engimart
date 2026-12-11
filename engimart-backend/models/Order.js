const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String, required: true },
  price:    { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  image:    { type: String, default: '' },
});

const orderSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:           [orderItemSchema],
  totalPrice:      { type: Number, required: true, min: 0 },
  status:          { type: String, enum: ['pending','confirmed','processing','shipped','delivered','cancelled'], default: 'pending' },
  shippingAddress: { type: String, default: '' },
  paymentMethod:   { type: String, default: 'cash' },
  deliveredAt:     { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
