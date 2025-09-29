const express = require('express');
const Transaction = require('../models/Transaction');
const router = express.Router();

// Get user transactions
router.get('/:userId', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const transactions = await Transaction.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments({ userId: req.params.userId });

    res.json({
      transactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add transaction
router.post('/', async (req, res) => {
  try {
    const { userId, symbol, name, type, action, quantity, price } = req.body;

    const transaction = new Transaction({
      userId,
      symbol,
      name,
      type,
      action,
      quantity,
      price,
      totalAmount: quantity * price
    });

    await transaction.save();
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get transaction statistics
router.get('/:userId/stats', async (req, res) => {
  try {
    const stats = await Transaction.aggregate([
      { $match: { userId: req.params.userId } },
      {
        $group: {
          _id: '$action',
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const monthlyStats = await Transaction.aggregate([
      { $match: { userId: req.params.userId } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            action: '$action'
          },
          totalAmount: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);

    res.json({ stats, monthlyStats });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;