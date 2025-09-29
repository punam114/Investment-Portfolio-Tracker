# Investment Portfolio Tracker - Backend

A Node.js backend API for managing investment portfolios with MongoDB database.

## Features

- User authentication integration with Firebase
- Portfolio management (stocks and cryptocurrencies)
- Transaction history tracking
- Watchlist functionality
- Real-time price updates
- RESTful API endpoints

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/investment-portfolio
JWT_SECRET=your_jwt_secret_key_here
FIREBASE_PROJECT_ID=your_firebase_project_id
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
```

3. Start MongoDB service on your machine

4. Run the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register/login user
- `GET /api/auth/profile/:firebaseUid` - Get user profile

### Portfolio
- `GET /api/portfolio/:userId` - Get user portfolio
- `POST /api/portfolio` - Add/update portfolio holding
- `PUT /api/portfolio/update-prices` - Update portfolio prices
- `DELETE /api/portfolio/:id` - Delete holding

### Transactions
- `GET /api/transactions/:userId` - Get user transactions
- `POST /api/transactions` - Add transaction
- `GET /api/transactions/:userId/stats` - Get transaction statistics

### Watchlist
- `GET /api/watchlist/:userId` - Get user watchlist
- `POST /api/watchlist` - Add to watchlist
- `DELETE /api/watchlist/:userId/:symbol` - Remove from watchlist
- `PUT /api/watchlist/update-prices` - Update watchlist prices

## Database Models

- **User**: User profile and totals
- **Portfolio**: User holdings with current values
- **Transaction**: Buy/sell transaction history
- **Watchlist**: Tracked stocks/crypto without ownership