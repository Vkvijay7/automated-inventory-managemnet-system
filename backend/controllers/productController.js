const Product = require('../models/Product');
const ActivityLog = require('../models/ActivityLog');
const generateQR = require('../utils/generateQR');

exports.addProduct = async (req, res) => {
  try {
    const { name, category, quantity, price } = req.body;
    const product = new Product({ name, category, quantity, price });
    const qrCodeUrl = await generateQR(product._id.toString());
    product.qrCodeUrl = qrCodeUrl;
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: 'Error adding product', error: err.message });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching products', error: err.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching product', error: err.message });
  }
};

exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, quantity } = req.body;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    
    if (action === 'restock') {
      product.quantity += quantity;
    } else if (action === 'sale') {
      if (product.quantity < quantity) return res.status(400).json({ message: 'Not enough stock' });
      product.quantity -= quantity;
    } else {
      return res.status(400).json({ message: 'Invalid action' });
    }

    product.history.push({
      action,
      quantity: quantity,
      updatedBy: req.user._id,
    });
    
    await product.save();

    await ActivityLog.create({
      employee: req.user._id,
      action: `${action} - ${quantity}`,
      product: product._id,
      quantityChanged: quantity,
    });

    res.json({ message: 'Stock updated', product });
  } catch (err) {
    res.status(500).json({ message: 'Error updating stock', error: err.message });
  }
};
