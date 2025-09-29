# Investment-Portfolio-Tracker

A full-stack investment portfolio tracking application built with React, Node.js, Express, and MongoDB.

## Features

- User authentication with Firebase
- Portfolio management (stocks and crypto)
- Real-time market data from Alpha Vantage and CoinGecko APIs
- Transaction history tracking
- Portfolio analytics and charts
- Watchlist functionality
- Responsive dark theme UI

## Tech Stack

**Frontend:**
- React 19 with Vite
- Tailwind CSS
- Firebase Authentication
- Chart.js for data visualization
- React Router for navigation

**Backend:**
- Node.js with Express
- MongoDB with Mongoose
- Firebase Admin SDK
- JWT for authentication
- External APIs (Alpha Vantage, CoinGecko)

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Firebase project
- Alpha Vantage API key (optional)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your values:
   ```
   MONGODB_URI=mongodb://localhost:27017/investment-portfolio
   JWT_SECRET=your_jwt_secret_here_minimum_32_characters
   PORT=5000
   ```

5. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your Firebase config:
   ```
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## Security Fixes Applied

- ✅ Removed hardcoded Firebase API key
- ✅ Fixed JWT secret fallback vulnerability
- ✅ Added input validation to prevent NoSQL injection
- ✅ Added global error handling middleware
- ✅ Added null checks for DOM elements
- ✅ Created environment variable templates
- ✅ Fixed MongoDB deprecation warnings

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register/login user
- `GET /api/auth/profile/:firebaseUid` - Get user profile

### Portfolio
- `GET /api/assets/:userId` - Get user assets
- `POST /api/assets` - Add new asset
- `PUT /api/assets/:id` - Update asset
- `DELETE /api/assets/:id` - Delete asset

### Transactions
- `GET /api/transactions/:userId` - Get transaction history
- `POST /api/transactions` - Add new transaction

### Watchlist
- `GET /api/watchlist/:userId` - Get watchlist
- `POST /api/watchlist` - Add to watchlist
- `DELETE /api/watchlist/:userId/:symbol` - Remove from watchlist

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License