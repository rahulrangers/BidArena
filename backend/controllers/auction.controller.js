const auctionService = require('../services/auction.service');

exports.createAuction = async (req, res, next) => {
  try {
    const { title, description, imageUrl, startPrice, startTime, endTime } = req.body;
    const sellerId = req.user.id; // From auth middleware
    console.log(startTime)
    console.log(endTime)
    const auction = await auctionService.createAuction({
      title,
      description,
      imageUrl,
      startPrice,
      startTime,
      endTime,
      sellerId,
    });

    res.status(201).json({ success: true, auction });
  } catch (err) {
    next(err);
  }
};

exports.getAllAuctions = async (req, res, next) => {
  try {
    const auctions = await auctionService.getAllAuctions();
    res.json({ success: true, auctions });
  } catch (err) {
    next(err);
  }
};

exports.getAuctionById = async (req, res, next) => {
  try {
    const auction = await auctionService.getAuctionById(req.params.id);
    res.json({ success: true, auction });
  } catch (err) {
    next(err);
  }
};
