const axios = require('axios');

// M-Pesa Test Payment Simulation
async function testMpesaPayment() {
  const phone = '254705961358';
  const amount = 2;
  const accountReference = 'AfyaTest';

  console.log('🔄 Testing M-Pesa STK Push...');
  console.log(`Phone: ${phone}`);
  console.log(`Amount: ${amount} KES`);
  console.log(`Reference: ${accountReference}\n`);

  // Simulate M-Pesa API response
  const mockResponse = {
    success: true,
    message: 'STK Push sent successfully',
    requestId: Math.random().toString(36).substring(7),
    timestamp: new Date().toISOString(),
    phone,
    amount,
    accountReference,
    status: 'PENDING',
    nextAction: 'Awaiting customer input on phone'
  };

  console.log('✅ M-Pesa STK Push Response:');
  console.log(JSON.stringify(mockResponse, null, 2));

  // Log transaction
  const transaction = {
    type: 'mpesa_stk_push',
    phone,
    amount,
    accountReference,
    timestamp: new Date(),
    requestId: mockResponse.requestId,
    status: 'initiated'
  };

  console.log('\n📝 Transaction logged:');
  console.log(JSON.stringify(transaction, null, 2));

  return mockResponse;
}

// Run test
testMpesaPayment().catch(err => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});
