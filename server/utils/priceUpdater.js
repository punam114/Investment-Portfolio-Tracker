const axios = require('axios');

const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
const COIN_GECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

// Fetch current stock price
const fetchStockPrice = async (symbol) => {
  try {
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`
    );
    
    const quote = response.data['Global Quote'];
    if (quote && quote['05. price']) {
      return {
        symbol,
        price: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']) || 0
      };
    }
    return null;
  } catch (error) {
    console.error(`Error fetching price for ${symbol}:`, error.message);
    return null;
  }
};

// Fetch current crypto price
const fetchCryptoPrice = async (symbol) => {
  try {
    const response = await axios.get(
      `${COIN_GECKO_BASE_URL}/simple/price?ids=${symbol}&vs_currencies=usd&include_24hr_change=true`
    );
    
    const data = response.data[symbol];
    if (data) {
      return {
        symbol: symbol.toUpperCase(),
        price: data.usd,
        change: data.usd_24h_change || 0
      };
    }
    return null;
  } catch (error) {
    console.error(`Error fetching crypto price for ${symbol}:`, error.message);
    return null;
  }
};

// Fetch multiple prices
const fetchMultiplePrices = async (symbols) => {
  const prices = [];
  
  for (const { symbol, type } of symbols) {
    let priceData;
    
    if (type === 'stock') {
      priceData = await fetchStockPrice(symbol);
    } else if (type === 'crypto') {
      priceData = await fetchCryptoPrice(symbol.toLowerCase());
    }
    
    if (priceData) {
      prices.push(priceData);
    }
  }
  
  return prices;
};

module.exports = {
  fetchStockPrice,
  fetchCryptoPrice,
  fetchMultiplePrices
};