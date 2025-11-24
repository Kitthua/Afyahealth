const express = require('express');
const admin = require('firebase-admin');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  const uid = req.user.uid;
  const snapshot = await admin.firestore().collection(`users/${uid}/patient_records`).get();
  const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  res.json(records);
});

router.post('/', auth, async (req, res) => {
  const uid = req.user.uid;
  const record = req.body;
  await admin.firestore().collection(`users/${uid}/patient_records`).add(record);
  res.json({ status: 'success' });
});

module.exports = router;
