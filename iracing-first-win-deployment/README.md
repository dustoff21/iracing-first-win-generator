# iRacing First Win Social Card Generator

A mobile-first web application that generates beautiful, minimalist social media cards for iRacing Formula Vee "First Win" moments using real iRacing data.

## Features

- **Real iRacing Data Integration**: Authenticates with iRacing API to fetch actual race results and member statistics
- **Mobile-First Design**: Responsive interface optimized for mobile devices
- **Multiple Card Sizes**: Generate cards in 1920×1080 (landscape) and 1080×1350 (portrait) formats
- **Elegant Design**: Minimalist aesthetic with off-black (#0B0B0C) and cream (#F6F3EC) color palette
- **First Win Detection**: Automatically finds your first Formula Vee win, or falls back to best finish
- **Secure Authentication**: Session-based login with no credential storage

## Quick Start

### Prerequisites

- Node.js 18+ installed
- iRacing account with "Legacy Authentication" enabled
- System dependencies for image generation (Ubuntu/Debian):
  ```bash
  sudo apt-get install libcairo2-dev libjpeg-dev libpango1.0-dev libgif-dev build-essential g++ libpixman-1-dev
  ```

### Installation

1. **Clone and setup the project:**
   ```bash
   cd /home/ubuntu/ir-first-win
   npm install
   ```

2. **Install client dependencies:**
   ```bash
   cd client
   npm install
   ```

3. **Start the backend server:**
   ```bash
   cd ..
   npm start
   ```

4. **Start the frontend development server:**
   ```bash
   cd client
   npm run dev
   ```

5. **Open your browser:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

### Usage

1. **Enable Legacy Authentication** in your iRacing account:
   - Go to iRacing.com → Account → Security
   - Enable "Legacy Read Only Authentication"

2. **Login** with your iRacing credentials

3. **Generate Card**:
   - Choose your preferred size (1920×1080 or 1080×1350)
   - Click "Generate Card"
   - Download the result

## API Endpoints

- `POST /api/login` - Authenticate with iRacing
- `POST /api/generate-card` - Generate social card
- `GET /api/health` - Health check

## Current Status

✅ **Completed:**
- Backend API with iRacing authentication
- Data fetching for member stats and Formula Vee results
- Mobile-first React frontend
- Session management
- Card data generation (JSON format)

🚧 **In Progress:**
- PNG image generation with Canvas
- High-resolution (300 DPI) output
- Track map visualization
- Sparkline charts for iR/SR progression

## Architecture

```
ir-first-win/
├── server/
│   ├── index.js      # Express server
│   ├── iracing.js    # iRacing API integration
│   └── card.js       # Card generation logic
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Environment Variables

Create a `.env` file (optional):
```env
PORT=3000
NODE_ENV=development
```

## Security Notes

- Credentials are only stored in memory during the session
- No persistent storage of login information
- Sessions expire after 1 hour of inactivity
- Uses iRacing's official API endpoints

## Deployment

The app is designed to be deployed on platforms like:
- Render
- Fly.io
- Railway
- Vercel (frontend) + Railway (backend)

## Contributing

This is a focused MVP for Formula Vee first wins. Future enhancements could include:
- Support for other racing series
- Custom color themes based on car livery
- Integration with Printful for merchandise
- Advanced data visualizations
- Team/league card generation

## License

ISC License - Feel free to use and modify for your racing community!

---

**Member #1290750** | Powered by iRacing Data API
