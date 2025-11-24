const express = require('express');
const admin = require('firebase-admin');
const auth = require('../middleware/auth');
const { mpesaSTKPush } = require('../utils/mpesa');
const { stripePayment } = require('../utils/stripe');
const router = express.Router();

// M-Pesa Payment initiation (STK Push)
router.post('/mpesa', auth, async (req, res) => {
  const { phone, amount, accountReference } = req.body;
  try {
    const result = await mpesaSTKPush(phone, amount, accountReference || 'AfyaPayment');

    // Log initiation to Firestore
    try {
      await admin.firestore().collection('payments').add({
        type: 'mpesa_initiation',
        userId: req.user?.uid || null,
        phone,
        amount,
        result,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error('Failed to log mpesa initiation', err);
    }

    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// M-Pesa callback endpoint - Safaricom will POST the result here
router.post('/mpesa/callback', async (req, res) => {
  const body = req.body;
  // Save the callback payload to Firestore for later reconciliation
  try {
    await admin.firestore().collection('mpesa_callbacks').add({
      body,
      receivedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Failed to persist mpesa callback', err);
  }

  // Reply quickly with HTTP 200 to acknowledge receipt
  res.status(200).json({ status: 'received' });
});

// Stripe Payment (Card)
router.post('/stripe', auth, async (req, res) => {
  const { amount, token } = req.body;
  try {
    const result = await stripePayment(amount, token);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// M-Pesa validation endpoint for C2B payments
router.post('/mpesa/validate', async (req, res) => {
  // Accept all payments for now
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
});

module.exports = router;
