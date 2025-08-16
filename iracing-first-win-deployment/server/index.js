const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { login, getMemberData, getFormulaVeeResults } = require('./iracing');
const { generateCard } = require('./card');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, '../dist')));

// Store session cookies in memory (not persistent)
const sessions = new Map();

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    console.log('Attempting login...');
    const cookies = await login(email, password);
    
    // Generate session ID and store cookies
    const sessionId = Math.random().toString(36).substring(2, 15);
    sessions.set(sessionId, { cookies, timestamp: Date.now() });
    
    res.json({ sessionId, success: true });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(401).json({ error: 'Authentication failed', details: error.message });
  }
});

// Generate card endpoint
app.post('/api/generate-card', async (req, res) => {
  try {
    const { sessionId, size = '1920x1080', memberId = '1290750' } = req.body;
    
    if (!sessionId || !sessions.has(sessionId)) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    const session = sessions.get(sessionId);
    const cookies = session.cookies;

    console.log('Fetching member data...');
    const memberData = await getMemberData(cookies, memberId);
    
    console.log('Fetching Formula Vee results...');
    const raceResults = await getFormulaVeeResults(cookies, memberId);
    
    console.log('Generating card...');
    const cardBuffer = await generateCard({
      memberData,
      raceResults,
      size,
      memberId
    });

    res.set({
      'Content-Type': 'image/png',
      'Content-Disposition': `attachment; filename="first-win-${size}.png"`
    });
    
    res.send(cardBuffer);
  } catch (error) {
    console.error('Card generation error:', error.message);
    res.status(500).json({ error: 'Failed to generate card', details: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', sessions: sessions.size });
});

// Catch-all handler: send back React's index.html file for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
