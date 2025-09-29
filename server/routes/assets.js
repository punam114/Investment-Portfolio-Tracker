const express = require('express');
const Portfolio = require('../models/Portfolio');
const Transaction = require('../models/Transaction');
const router = express.Router();

// Get user assets (portfolio)
router.get('/:userId', async (req, res) => {
  try {
    const assets = await Portfolio.find({ userId: req.params.userId });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add new asset to portfolio
router.post('/', async (req, res) => {
  try {
    const { userId, name, symbol, quantity, price, type } = req.body;

    // Check if asset already exists
    let asset = await Portfolio.findOne({ userId, symbol });

    if (asset) {
      // Update existing asset
      const newQuantity = asset.quantity + quantity;
      const newTotalInvested = asset.totalInvested + (quantity * price);
      asset.quantity = newQuantity;
      asset.averagePrice = newTotalInvested / newQuantity;
      asset.totalInvested = newTotalInvested;
      asset.currentPrice = price;
      await asset.save();
    } else {
      // Create new asset
      asset = new Portfolio({
        userId,
        symbol,
        name,
        type: type || 'stock',
        quantity,
        averagePrice: price,
        currentPrice: price,
        totalInvested: quantity * price
      });
      await asset.save();
    }

    // Record transaction
    const transaction = new Transaction({
      userId,
      symbol,
      name,
      type: type || 'stock',
      action: 'buy',
      quantity,
      price,
      totalAmount: quantity * price
    });
    await transaction.save();

    res.json(asset);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update asset
router.put('/:id', async (req, res) => {
  try {
    const { quantity, price } = req.body;
    const asset = await Portfolio.findById(req.params.id);
    
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    asset.quantity = quantity;
    asset.currentPrice = price;
    asset.averagePrice = price; // Simplified for now
    asset.totalInvested = quantity * price;
    await asset.save();

    res.json(asset);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete asset
router.delete('/:id', async (req, res) => {
  try {
    const asset = await Portfolio.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    await Portfolio.deleteOne({ _id: req.params.id });
    res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;