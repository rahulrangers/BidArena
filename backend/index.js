const express = require('express');
const http = require('http');
const { initSocket } = require('./utils/socket');
const cors = require('cors')

const authRoutes = require('./routes/auth.routes');
const auctionRoutes = require('./routes/auction.routes');
const bidRoutes = require('./routes/bid.routes');
const walletRoutes = require('./routes/wallet.routes');
const paymentRoutes = require('./routes/payment.route')
const { closeExpiredAuctions } = require('./jobs/closeAuction.job');

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cors())
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/auctions', auctionRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/payments', paymentRoutes);

const io = initSocket(server);

closeExpiredAuctions();
setInterval(closeExpiredAuctions, 60 * 1000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
