# Fetcher - Binance API Price Monitor with Sound Alerts

A Node.js application that fetches cryptocurrency prices from Binance API and provides sound alerts when prices reach target levels.

## Features

- Real-time cryptocurrency price monitoring
- Sound alerts when price reaches target
- Configurable target prices
- Option to alert once or continuously
- Terminal beep and audio file support

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your Binance API credentials:
```
API_KEY=your_api_key_here
SEC_KEY=your_secret_key_here
```

3. Configure sound alerts in `new.js`:
```javascript
const TARGET_PRICE = 0.5; // Set your target price
const SOUND_ENABLED = true; // Enable/disable sound
const ALERT_ONCE = true; // Alert once or continuously
```

## Usage

Run the application:
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

## Sound Configuration

### Terminal Beep (Default)
The application uses terminal beep by default, which works on most systems.

### Custom Audio Files
To use custom audio files:

1. Add your audio file (e.g., `alert.mp3`) to the project directory
2. Uncomment and modify the audio file section in `new.js`:
```javascript
soundPlayer.play('alert.mp3', (err) => {
  if (err) console.log('Could not play sound file:', err);
});
```

### Supported Audio Formats
- MP3
- WAV
- OGG
- And other formats supported by your system's audio player

## Configuration Options

- `TARGET_PRICE`: The price threshold to trigger alerts
- `SOUND_ENABLED`: Enable/disable all sound alerts
- `ALERT_ONCE`: If true, alerts only once when target is reached; if false, alerts every time price is above target

## Dependencies

- axios: HTTP client for API requests
- crypto: For API signature generation
- dotenv: Environment variable management
- play-sound: Audio file playback
- nodemon: Development auto-restart (dev dependency) 