const express = require('express');
const Watchlist = require('../models/Watchlist');
const router = express.Router();

// Get user watchlist
router.get('/:userId', async (req, res) => {
  try {
    const watchlist = await Watchlist.find({ userId: req.params.userId });
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add to watchlist
router.post('/', async (req, res) => {
  try {
    const { userId, symbol, name, type, currentPrice, priceChange } = req.body;

    const existingItem = await Watchlist.findOne({ userId, symbol });
    if (existingItem) {
      return res.status(400).json({ message: 'Item already in watchlist' });
    }

    const watchlistItem = new Watchlist({
      userId,
      symbol,
      name,
      type,
      currentPrice: currentPrice || 0,
      priceChange: priceChange || 0
    });

    await watchlistItem.save();
    res.json(watchlistItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove from watchlist
router.delete('/:userId/:symbol', async (req, res) => {
  try {
    const { userId, symbol } = req.params;
    
    const result = await Watchlist.deleteOne({ userId, symbol });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Item not found in watchlist' });
    }

    res.json({ message: 'Item removed from watchlist' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update watchlist prices
router.put('/update-prices', async (req, res) => {
  try {
    const { prices } = req.body; // Array of { symbol, price, priceChange }
    
    for (const priceData of prices) {
      await Watchlist.updateMany(
        { symbol: priceData.symbol },
        {
          currentPrice: priceData.price,
          priceChange: priceData.priceChange || 0
        }
      );
    }

    res.json({ message: 'Watchlist prices updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;