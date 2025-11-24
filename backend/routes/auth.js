const express = require('express');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// File-based user storage
const USERS_FILE = path.join(__dirname, '../data/users.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Load users from file
const loadUsers = () => {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.warn('Error loading users:', err.message);
  }
  return {};
};

// Save users to file
const saveUsers = (users) => {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving users:', err.message);
  }
};

let users = loadUsers();
let userIdCounter = 1;

// Register
router.post('/register', async (req, res) => {
  const { email, password, name, phone } = req.body;
  if (!email || !password || !name || !phone) {
    return res.status(400).json({ error: 'All fields required' });
  }

  // Check if user already exists
  if (Object.values(users).some(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }

  try {
    const uid = `user_${userIdCounter++}`;
    const user = { uid, email, password, name, phone, createdAt: new Date() };
    users[uid] = user;
    
    // Save to file
    saveUsers(users);

    const token = jwt.sign({ uid, email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { uid, email, name, phone } 
    });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    // Find user by email
    const user = Object.values(users).find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ uid: user.uid, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { uid: user.uid, email: user.email, name: user.name, phone: user.phone } 
    });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

module.exports = router;
