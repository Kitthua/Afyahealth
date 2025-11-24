const { Storage } = require('@google-cloud/storage');
const path = require('path');

const bucketName = process.env.FIREBASE_STORAGE_BUCKET || 'afyahealth-dfb82.appspot.com';
const keyFile = path.join(__dirname, 'serviceAccountKey.json');

async function main() {
  const storage = new Storage({ projectId: 'afyahealth-dfb82', keyFilename: keyFile });
  const bucket = storage.bucket(bucketName);
  const [exists] = await bucket.exists();
  if (exists) {
    console.log('Bucket already exists:', bucketName);
    return;
  }
  console.log('Creating bucket:', bucketName);
  try {
    await storage.createBucket(bucketName, { location: 'US' });
    console.log('Bucket created:', bucketName);
  } catch (err) {
    console.error('Failed to create bucket:', err.message || err);
    process.exit(1);
  }
}

main();
