import axios from 'axios';
import crypto from 'crypto';
import qs from 'querystring';
import dotenv from 'dotenv';
import player from 'play-sound';


dotenv.config();

const BASE = "https://api.binance.com"; // change to binance.us if using that

// Function to check if price reached target and play sound
function checkPriceAlert(symbol, currentPrice,TARGET_PRICE) {
  if (!SOUND_ENABLED) return;
  
  const price = parseFloat(currentPrice);
  
  if (price >= TARGET_PRICE) {
    // Check if we should alert only once
    if (ALERT_ONCE && targetReached) {
      return; // Already alerted, don't alert again
    }
    
    console.log(`🚨 ALERT: ${symbol} reached target price of ${TARGET_PRICE}! Current price: ${price}`);
    playSoundFile();
    
    if (ALERT_ONCE) {
      targetReached = true;
    }
  } else {
    // Reset the flag when price goes below target (for ALERT_ONCE functionality)
    if (ALERT_ONCE && targetReached) {
      targetReached = false;
      console.log(`📉 Price dropped below target. Monitoring for next target reach...`);
    }
  }
}

async function signedRequest(path, apiKey, apiSecret, extraParams = {}) {
  const timestamp = Date.now();
  const params = { timestamp, ...extraParams };
  const query = qs.stringify(params);
  const signature = crypto
    .createHmac("sha256", apiSecret)
    .update(query)
    .digest("hex");
  const url = `${BASE}${path}?${query}&signature=${signature}`;
  const resp = await axios.get(url, {
    headers: { "X-MBX-APIKEY": apiKey },
    timeout: 10000,
  });
  return resp.data;
}

/**
 * Get total cross-margin balance expressed in USDT.
 */
// async function getCrossMarginTotalInUSDT(apiKey, apiSecret) {
//   // 1. Get margin account (cross)
//   const marginData = await signedRequest("/sapi/v1/margin/account", apiKey, apiSecret);
//   console.log("BTC value summary:", marginData.totalAssetOfBtc);

//   // 2. Build list of non-zero assets (free + locked)

//   const assets = marginData.userAssets || [];
//   const nonZero = assets
//     .map(a => {
//       const free = parseFloat(a.free);
//       const locked = parseFloat(a.locked);
//       const total = free + locked;
//       return { asset: a.asset, total };
//     })
//     .filter(a => a.total > 0);

//   if (nonZero.length === 0) return 0;

//   // 3. Fetch price for each asset against USDT (skip if asset is USDT)
//   const priceCache = {}; // symbol -> price
//   const fetchPrice = async (symbol) => {
//     if (priceCache[symbol]) return priceCache[symbol];
//     // try direct pair like BTCUSDT; if not available, skip
//     try {
//       const resp = await axios.get(`${BASE}/api/v3/ticker/price`, {
//         params: { symbol: symbol + "USDT" },
//         timeout: 5000,
//       });
//       const price = parseFloat(resp.data.price);
//       priceCache[symbol] = price;
//       return price;
//     } catch {
//       return null; // could implement fallback via intermediate quotes if needed
//     }
//   };

//   let totalUSDT = 0;
//   for (const { asset, total } of nonZero) {
//     if (asset === "USDT") {
//       totalUSDT += total;
//       continue;
//     }
//     const price = await fetchPrice(asset);
//     if (price !== null) {
//       totalUSDT += total * price;
//     } else {
//       // could not get price; optionally ignore or handle separately
//     }
//   }

//   return totalUSDT;
// }

export const getInfoCoinBase = async (symbol) => {
    try {
        const response = await axios.get(`https://api.coinbase.com/v2/prices/BTC-INR/buy`);
        const data = response.data.data;
        return data.amount;
        }catch (err) {
        console.error('Error:', err);
        return null;
    }
};


async function getCrossMarginTotalInBTC(apiKey, apiSecret) {
    // 1. Get margin account (cross)
    const marginData = await signedRequest("/sapi/v1/margin/account", apiKey, apiSecret);
    console.log("BTC value summary:", marginData.totalAssetOfBtc);
    // console.log("BTC value summary:", marginData.totalNetAssetOfBtc);
    // console.log("BTC value summary:", marginData.totalLiabilityOfBtc);
    return [marginData.totalAssetOfBtc, marginData.totalNetAssetOfBtc, marginData.totalLiabilityOfBtc];
    return marginData.totalAssetOfBtc;
}




async function runFetcher() {
  try {
    const apiKey = process.env.API_KEY;
    const apiSecret = process.env.SEC_KEY;
    const balances = await getCrossMarginTotalInBTC(apiKey, apiSecret);
    const USDT = await getInfoCoinBase();
    const balance1 = balances[1] * USDT;
    
    console.log(`[${new Date().toLocaleTimeString()}] Total cross-margin balance in INR:`, balance1.toFixed(2));
  } catch (error) {
    console.error(`[${new Date().toLocaleTimeString()}] Error:`, error.message);
  }
}

// Run immediately
// runFetcher();

// Then run every 2 seconds
// setInterval(runFetcher, 2000);


async function getInfo(symbol) {
  try {
    const response = await axios.get(`${BASE}/api/v3/ticker/price?symbol=${symbol}`);
    const price = response.data.price;
    console.log(`Price of ${symbol} is:`, price);
    const target =  "0.1280"
    // Check if price reached target and play sound alert
    checkPriceAlert(symbol, price,target);
  } catch (err) {
    console.error('Error:', err);
  }
}

getInfo('SAHARAUSDT');

setInterval(() => getInfo('FISUSDT'), 2000);