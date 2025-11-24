const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

// Generate test token
const testUser = {
  uid: 'test-user-123',
  email: 'test@afya.com'
};

const token = jwt.sign(testUser, JWT_SECRET, { expiresIn: '7d' });

console.log('🔐 Test JWT Token Generated:');
console.log(token);
console.log('\n📝 Usage:');
console.log('Add this header to your requests:');
console.log(`Authorization: Bearer ${token}`);
