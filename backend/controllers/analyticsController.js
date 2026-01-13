const Product = require('../models/Product');

exports.getMostSoldProducts = async (req, res) => {
  try {
    const products = await Product.find();
    const sorted = products
      .map(product => {
        const totalSold = product.history
          .filter(h => h.action === 'sale')
          .reduce((sum, h) => sum + h.quantity, 0);

        return {
          _id: product._id,
          name: product.name,
          category: product.category,
          quantity:product.quantity,
          totalSold,
        };
      })
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5);

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching insights', error: err.message });
  }
};


exports.getRestockRecommendations = async (req, res) => {
  try {
    const products = await Product.find();
    
    const recommendations = products
      .map(product => {
        // Calculate total sales in the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const recentSales = product.history
          .filter(h => h.action === 'sale' && new Date(h.date) >= thirtyDaysAgo)
          .reduce((sum, h) => sum + h.quantity, 0);
        
        // Calculate average daily sales
        const avgDailySales = recentSales / 30;
        
        // Calculate days of inventory remaining
        const daysOfInventory = product.quantity / avgDailySales;
        
        // Determine recommendation priority
        let priority = 'low';
        if (daysOfInventory < 3 || product.quantity === 0) {
          priority = 'high';
        } else if (daysOfInventory < 7) {
          priority = 'medium';
        }
        
        // Calculate suggested restock quantity (2 weeks of inventory)
        const suggestedRestock = Math.max(0, Math.ceil(avgDailySales * 14 - product.quantity));
        
        return {
          _id: product._id,
          name: product.name,
          category: product.category,
          currentStock: product.quantity,
          avgDailySales: parseFloat(avgDailySales.toFixed(2)),
          daysOfInventory: parseFloat(daysOfInventory.toFixed(2)),
          priority,
          suggestedRestock
        };
      })
      // Filter out products with no sales or infinite inventory days
      .filter(rec => !isNaN(rec.daysOfInventory) && isFinite(rec.daysOfInventory))
      // Sort by priority (high first) and then by days of inventory (low first)
      .sort((a, b) => {
        const priorityOrder = { high: 1, medium: 2, low: 3 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return a.daysOfInventory - b.daysOfInventory;
      });

    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ message: 'Error generating recommendations', error: err.message });
  }
};