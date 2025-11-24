// utils/sms.js
// Example SMS sender using Twilio (replace with your provider and credentials)
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhone = process.env.TWILIO_PHONE;
const twilio = accountSid && authToken ? require('twilio')(accountSid, authToken) : null;


function isE164(phone) {
  // E.164 format: +2547XXXXXXXX
  return /^\+2547\d{8}$/.test(phone);
}

async function sendSMS(to, message) {
  if (!twilio || !accountSid || !authToken || !twilioPhone) {
    throw new Error('Twilio credentials missing or not configured');
  }
  if (!isE164(to)) {
    throw new Error('Phone number must be in E.164 format (+2547XXXXXXXX)');
  }
  return twilio.messages.create({
    body: message,
    from: twilioPhone,
    to,
  });
}

module.exports = { sendSMS, isE164 };
