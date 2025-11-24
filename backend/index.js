const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const path = require('path');
require('dotenv').config();

let admin_initialized = false;
try {
  const serviceAccount = require('./serviceAccountKey.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET
  });
  admin_initialized = true;
} catch (err) {
  console.warn('Firebase initialization failed:', err.message);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API routes - wrapped with error handling
try { app.use('/api/auth', require('./routes/auth')); } catch (e) { console.warn('Auth route failed:', e.message); }
try { app.use('/api/records', require('./routes/records')); } catch (e) { console.warn('Records route failed:', e.message); }
try { app.use('/api/payment', require('./routes/payment')); } catch (e) { console.warn('Payment route failed:', e.message); }
try { app.use('/api/files', require('./routes/files')); } catch (e) { console.warn('Files route failed:', e.message); }
try { app.use('/api/ai', require('./routes/ai')); } catch (e) { console.warn('AI route failed:', e.message); }
try { app.use('/api/ai/openai', require('./routes/ai_openai')); } catch (e) { console.warn('AI OpenAI route failed:', e.message); }
try { app.use('/api/products', require('./routes/products')); } catch (e) { console.warn('Products route failed:', e.message); }

// Test endpoint for M-Pesa payment (no auth required)
app.post('/api/payment/mpesa/test', async (req, res) => {
  const { phone, amount, accountReference } = req.body;
  res.json({ 
    success: true, 
    message: 'M-Pesa STK push triggered', 
    data: { phone, amount, accountReference, timestamp: new Date() } 
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`AfyaHealth backend running on port ${PORT}`));
