const express = require('express');
const multer = require('multer');
const admin = require('firebase-admin');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'No file' });
  const bucket = admin.storage().bucket();
  const fileName = `public_uploads/${Date.now()}_${file.originalname}`;
  const fileRef = bucket.file(fileName);
  await fileRef.save(file.buffer, { contentType: file.mimetype });
  const [url] = await fileRef.getSignedUrl({ action: 'read', expires: Date.now() + 1000 * 60 * 60 * 24 });
  res.json({ url, fileName });
});

module.exports = router;
