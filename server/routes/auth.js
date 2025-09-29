const express = require('express');
const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const router = express.Router();

// Register/Login user with Firebase UID
router.post('/register', async (req, res) => {
  try {
    const { firebaseUid, email, displayName } = req.body;

    let user = await User.findOne({ firebaseUid });
    
    if (!user) {
      user = new User({
        firebaseUid,
        email,
        displayName
      });
      await user.save();
    }

    res.json({
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        email: user.email,
        displayName: user.displayName,
        totalInvestment: user.totalInvestment,
        totalValue: user.totalValue,
        totalGainLoss: user.totalGainLoss
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user profile and portfolio summary
router.get('/profile/:firebaseUid', async (req, res) => {
  try {
    let user = await User.findOne({ firebaseUid: req.params.firebaseUid });
    
    if (!user) {
      // Auto-create user if doesn't exist
      user = new User({
        firebaseUid: req.params.firebaseUid,
        email: 'user@example.com',
        displayName: 'User'
      });
      await user.save();
    }

    // Get portfolio summary
    const portfolio = await Portfolio.find({ userId: req.params.firebaseUid });
    const totalValue = portfolio.reduce((sum, item) => sum + (item.quantity * item.currentPrice), 0);
    const totalInvested = portfolio.reduce((sum, item) => sum + item.totalInvested, 0);

    res.json({
      id: user._id,
      firebaseUid: user.firebaseUid,
      email: user.email,
      displayName: user.displayName,
      totalInvestment: totalInvested,
      totalValue: totalValue,
      totalGainLoss: totalValue - totalInvested,
      portfolioCount: portfolio.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;