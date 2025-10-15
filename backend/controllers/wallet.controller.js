const walletService = require('../services/wallet.service');

exports.getBalance = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const balance = await walletService.getBalance(userId);
    res.json({ success: true, balance });
  } catch (err) {
    next(err);
  }
};

exports.topUpCredits = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body;

    if (amount <= 0) throw new Error('Top-up amount must be greater than 0');

    const transaction = await walletService.topUpCredits(userId, amount);
    res.status(201).json({ success: true, transaction });
  } catch (err) {
    next(err);
  }
};
