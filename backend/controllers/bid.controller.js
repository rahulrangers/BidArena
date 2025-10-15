const bidService = require('../services/bid.service');

exports.placeBid = async (req, res, next) => {
  try {
    const { auctionId, amount } = req.body;
    const userId = req.user.id;

    const bid = await bidService.placeBid({ auctionId, userId, amount });

    res.status(201).json({ success: true, bid });
  } catch (err) {
    next(err);
  }
};

exports.getBidsForAuction = async (req, res, next) => {
  try {
    const auctionId = req.params.auctionId;
    const bids = await bidService.getBidsForAuction(auctionId);

    res.json({ success: true, bids });
  } catch (err) {
    next(err);
  }
};
