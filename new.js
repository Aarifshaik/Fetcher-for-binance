import axios from 'axios';
import crypto from 'crypto';
import qs from 'querystring';
import dotenv from 'dotenv';
import readline from 'readline/promises';
import {harshBeep}  from './Sound.js';
import { stdin as input, stdout as output } from 'node:process';

dotenv.config();

const API_KEY = process.env.API_KEY;
const API_SECRET = process.env.SEC_KEY;
const BASE = 'https://api.binance.com'; // or https://api.binance.us

// Shared axios instance
const http = axios.create({ baseURL: BASE, timeout: 10000 });

// ─── Utilities ──────────────────────────────────────────────────────────
// Format timestamp
function stamp() {
  return new Date().toLocaleTimeString();
}

// Signed GET for Binance
async function signedGet(path, extra = {}) {
  const timestamp = Date.now();
  const query = qs.stringify({ timestamp, ...extra });
  const signature = crypto
    .createHmac('sha256', API_SECRET)
    .update(query)
    .digest('hex');
  const url = `${path}?${query}&signature=${signature}`;
  const resp = await http.get(url, { headers: { 'X-MBX-APIKEY': API_KEY } });
  return resp.data;
}

// Fetch BTC-INR price from Coinbase
async function getINRPrice() {
  const resp = await axios.get('https://api.coinbase.com/v2/prices/BTC-INR/buy');
  return parseFloat(resp.data.data.amount);
}

// ─── Core Functions ─────────────────────────────────────────────────────

// 1) Cross-margin balance in INR
async function fetchAndLogBalance() {
  try {
    const { totalNetAssetOfBtc } = await signedGet('/sapi/v1/margin/account');
    const inrRate = await getINRPrice();
    const inrBal = totalNetAssetOfBtc * inrRate;
    console.log(`🧮 [${stamp()}] Cross-margin net Balance:₹${inrBal.toFixed(2)}`);
  } catch (err) {
    console.error(`❗ [${stamp()}] Balance fetch error:`, err.message);
  }
}

// 2) Price alert
let alerted = false;
async function fetchAndAlert(symbol, target) {
  try {
    const resp = await http.get(`/api/v3/ticker/price?symbol=${symbol}`);
    const price = parseFloat(resp.data.price);
    console.log(`💱 [${stamp()}] ${symbol}: ${price}`);
    if (price <= target && !alerted) {
      console.log(`🚨 [${stamp()}] ${symbol} reached target ₹${target}! Actual: ₹${price}`);
      harshBeep();
      alerted = true;
    } else if (price > target && alerted) {
      alerted = false;
      console.log(`⬇️ [${stamp()}] ${symbol} fell below target. Reset alert.`);
    }
  } catch (err) {
    console.error(`❗ [${stamp()}] Price fetch error:`, err.message);
  }
}

// ─── Startup & Menu ────────────────────────────────────────────────────

(async () => {
  const rl = readline.createInterface({ input, output });
  console.log('🔹 Choose an action:');
  console.log('  1) Check cross-margin balance every 2 s');
  console.log('  2) Alert when a symbol hits target every 2 s');
  const choice = await rl.question('Enter 1 or 2: ');

  let intervalId;

  if (choice.trim() === '1') {
    console.log('▶️ . Starting balance monitor. Press Ctrl+C to stop.');
    await fetchAndLogBalance(); // immediate
    intervalId = setInterval(fetchAndLogBalance, 2000);

  } else if (choice.trim() === '2') {
    const symbol = (await rl.question('Enter symbol (e.g. BTCUSDT): ')).trim().toUpperCase();
    const targetStr = await rl.question('Enter target price: ₹');
    const target = parseFloat(targetStr);
    if (isNaN(target)) {
      console.error('❌ Invalid target price. Exiting.');
      process.exit(1);
    }
    console.log(`▶️ Monitoring ${symbol} for ₹${target}… Press Ctrl+C to stop.`);
    await fetchAndAlert(symbol, target); // immediate
    intervalId = setInterval(() => fetchAndAlert(symbol, target), 2000);

  } else {
    console.error('❌ Invalid choice. Exiting.');
    process.exit(1);
  }

  // Graceful shutdown on Ctrl+C
  process.on('SIGINT', () => {
    clearInterval(intervalId);
    console.log('\n🛑 Monitoring stopped. Goodbye! 👋');
    process.exit(0);
  });

  rl.close();
})();
