const express = require('express');
const Portfolio = require('../models/Portfolio');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Get user portfolio
router.get('/:userId', async (req, res) => {
  try {
    const portfolio = await Portfolio.find({ userId: req.params.userId });
    res.json(portfolio);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add/Update portfolio holding
router.post('/', async (req, res) => {
  try {
    const { userId, symbol, name, type, quantity, price, action } = req.body;

    // Input validation
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: 'Valid userId is required' });
    }
    if (!symbol || typeof symbol !== 'string') {
      return res.status(400).json({ message: 'Valid symbol is required' });
    }
    if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
      return res.status(400).json({ message: 'Valid positive quantity is required' });
    }
    if (!price || typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ message: 'Valid positive price is required' });
    }

    let holding = await Portfolio.findOne({ 
      userId: { $eq: userId }, 
      symbol: { $eq: symbol } 
    });

    if (holding) {
      if (action === 'buy') {
        const totalQuantity = holding.quantity + quantity;
        const totalInvested = holding.totalInvested + (quantity * price);
        holding.quantity = totalQuantity;
        holding.averagePrice = totalInvested / totalQuantity;
        holding.totalInvested = totalInvested;
      } else if (action === 'sell') {
        if (holding.quantity < quantity) {
          return res.status(400).json({ message: 'Insufficient quantity to sell' });
        }
        holding.quantity -= quantity;
        holding.totalInvested -= (quantity * holding.averagePrice);
        
        if (holding.quantity === 0) {
          await Portfolio.deleteOne({ _id: holding._id });
          return res.json({ message: 'Holding sold completely' });
        }
      }
      await holding.save();
    } else {
      if (action === 'sell') {
        return res.status(400).json({ message: 'No holding found to sell' });
      }
      
      holding = new Portfolio({
        userId,
        symbol,
        name,
        type,
        quantity,
        averagePrice: price,
        totalInvested: quantity * price
      });
      await holding.save();
    }

    // Update user totals
    await updateUserTotals(userId);

    res.json(holding);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update portfolio prices
router.put('/update-prices', async (req, res) => {
  try {
    const { prices } = req.body; // Array of { symbol, price }
    
    for (const priceData of prices) {
      await Portfolio.updateMany(
        { symbol: priceData.symbol },
        {
          currentPrice: priceData.price,
          $expr: {
            currentValue: { $multiply: ['$quantity', priceData.price] },
            gainLoss: { $subtract: [{ $multiply: ['$quantity', priceData.price] }, '$totalInvested'] },
            gainLossPercentage: {
              $multiply: [
                { $divide: [
                  { $subtract: [{ $multiply: ['$quantity', priceData.price] }, '$totalInvested'] },
                  '$totalInvested'
                ]},
                100
              ]
            }
          }
        }
      );
    }

    res.json({ message: 'Prices updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete holding
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId format
    if (!id || typeof id !== 'string' || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({ message: 'Invalid ID format' });
    }

    const holding = await Portfolio.findById(id);
    if (!holding) {
      return res.status(404).json({ message: 'Holding not found' });
    }

    const userId = holding.userId;
    await Portfolio.deleteOne({ _id: id });
    await updateUserTotals(userId);

    res.json({ message: 'Holding deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Helper function to update user totals
async function updateUserTotals(userId) {
  try {
    const holdings = await Portfolio.find({ userId });
    
    const totals = holdings.reduce((acc, holding) => {
      acc.totalInvestment += holding.totalInvested || 0;
      acc.totalValue += holding.currentValue || holding.totalInvested || 0;
      return acc;
    }, { totalInvestment: 0, totalValue: 0 });

    const totalGainLoss = totals.totalValue - totals.totalInvestment;

    await User.updateOne(
      { firebaseUid: userId },
      {
        totalInvestment: totals.totalInvestment,
        totalValue: totals.totalValue,
        totalGainLoss
      }
    );
  } catch (error) {
    console.error('Error updating user totals:', error);
    throw error;
  }
}

module.exports = router;