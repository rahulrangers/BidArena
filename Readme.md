## 🏷️ BidArena — Real-Time Auction Platform

BidArena is a **real-time online auction platform** where users can participate in live auctions, place bids instantly, and manage their credits using secure **Stripe payments**.
Built with a scalable backend using **Node.js, Express, Prisma**, and **Socket.IO**, and a responsive **React** frontend, BidArena enables seamless, instant, and reliable auction experiences.


## 🚀 Features

### 🎯 Core Functionality

* **Live Auctions:** Users can view and participate in multiple concurrent auctions.
* **Real-Time Bidding:** Instantly updates bids across all connected clients using WebSockets (Socket.IO).
* **Bid Validation:** Ensures valid bid amounts and prevents concurrent overbidding using Prisma transactions.
* **Automatic Auction Closure:** Background job periodically checks for ended auctions and processes winners/refunds.

### 💳 Credits & Payments

* **Credit System:** Bids are placed using in-app credits.
* **Stripe Integration:** Secure credit top-ups using Stripe Checkout.
* **Webhook Handling:** Stripe webhooks automatically add credits on successful payments.
* **Transactional Consistency:** Uses Prisma transactions to atomically update user balances.

### ⚙️ System Reliability

* **Scheduled Jobs:** Background job closes expired auctions and refunds/credits users automatically.
* **Authentication:** JWT-based authentication for secure user sessions.
* **Notifications:** Real-time notifications to bidders and sellers when auctions close or bids are placed.

---

## 🧱 Architecture Overview

```
frontend/ (React)
 ├── components/
 ├── contexts/
 ├── pages/
 └── utils/

backend/ (Node.js + Express)
 ├── controllers/
 │    ├── auth.controller.js
 │    ├── auction.controller.js
 │    ├── bid.controller.js
 │    └── payment.controller.js
 ├── routes/
 │    ├── auth.routes.js
 │    ├── auction.routes.js
 │    ├── bid.routes.js
 │    ├── wallet.routes.js
 │    └── payment.routes.js
 ├── jobs/
 │    └── closeAuction.job.js     ← Background job for closing auctions
 ├── middleware/
 │    └── auth.middleware.js
 ├── prisma/
 │    └── schema.prisma
 ├── services/
 │    └── websocket.service.js
 └── index.js                     ← Server entry point
```

**Tech Stack**

| Layer            | Technology                                       |
| ---------------- | ------------------------------------------------ |
| Frontend         | React, TypeScript, Tailwind CSS                  |
| Backend          | Node.js, Express.js                              |
| Real-time        | Socket.IO                                        |
| Database         | PostgreSQL (via Prisma ORM)                      |
| Auth             | JWT                                              |
| Payments         | Stripe Checkout + Webhooks                       |
| Containerization | Docker                                           |
| Job Scheduling   | Node interval jobs (planned Redis Queue support) |

---

## ⚡ How It Works

### 1. **User Flow**

* User registers/logs in via JWT authentication.
* They start with base credits.
* Users can buy additional credits via Stripe.
* Credits are deducted as bids are placed.

### 2. **Auction Lifecycle**

* Seller creates an auction (start & end time defined).
* Bidders place bids in real-time; Socket.IO broadcasts updates instantly.
* When an auction ends:

  * The system auto-closes it via the **closeAuction.job**.
  * The highest bidder wins.
  * Seller gets credited; others get refunds.
  * Notifications are emitted via Socket.IO.

---

## 💵 Stripe Payment Flow

1. User selects a credit package in the **CreditsPurchaseModal**.
2. Frontend calls `/api/payments/create-checkout-session`.
3. Server creates a Stripe Checkout session and returns a URL.
4. On successful payment, Stripe triggers the `/api/payments/webhook`.
5. Webhook handler updates user credits in the database.

---

## 🧠 Why Prisma Transactions?

* To **prevent race conditions** when multiple users bid simultaneously.
* To **ensure atomic updates** — bids, credits, and auction status always remain consistent.
* Used in both bidding and auction-closing logic.

---

## 🧰 Setup Instructions

### Prerequisites

* Node.js (v20+)
* PostgreSQL
* Stripe account (for API keys)

### 1️⃣ Clone the Repo

```bash
git clone https://github.com/yourusername/bidarena.git
cd bidarena
```

### 2️⃣ Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Environment Variables

| Variable                | Description                   |
| ----------------------- | ----------------------------- |
| `DATABASE_URL`          | PostgreSQL connection string  |
| `JWT_SECRET`            | Secret for JWT authentication |
| `STRIPE_SECRET_KEY`     | Stripe API key                |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `FRONTEND_URL`          | Frontend base URL             |
| `PORT`                  | Server port (default: 5000)   |

---
