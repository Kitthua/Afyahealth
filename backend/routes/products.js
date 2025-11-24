const express = require('express');
const router = express.Router();




// Doctor list for booking and cart
let doctors = [
  { id: 1, name: "Dr. Shadrack Kithua Ngunguu", specialty: "Physician", service: "Internal Medicine Service", fee: 1100, available: true },
  { id: 2, name: "Dr. Maureen Mwangi", specialty: "Gynecologist", service: "Gynecology Service", fee: 1300, available: false },
  { id: 3, name: "Dr. Peter Njuguna", specialty: "Cardiologist", service: "Cardiology Service", fee: 1500, available: true },
  { id: 4, name: "Dr. Alfrick Achoki", specialty: "Pediatrician", service: "Pediatrics Service", fee: 1200, available: true },
  { id: 5, name: "Dr. Nahashon Kimutai", specialty: "Surgeon", service: "Surgery Service", fee: 2000, available: true },
  { id: 6, name: "Dr. Monicah Gitau", specialty: "Dermatologist", service: "Dermatology Service", fee: 1250, available: true },
];

// Store alarm requests: { doctorId: [phone1, phone2, ...] }
let doctorAlarms = {};
const { sendSMS } = require('../utils/sms');

// Simulate booking: POST /api/products/book/:id
router.get('/', (req, res) => {
  res.json(doctors);
});


// Book doctor or set alarm if occupied


router.post('/book/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { phone } = req.body;
  const doc = doctors.find(d => d.id === id);
  if (!doc) return res.status(404).json({ error: 'Doctor not found' });
  if (!doc.available) {
    // Set alarm for this phone number
    if (!phone) return res.status(400).json({ error: 'Phone required for alarm' });
    // Validate phone format
    try {
      const { isE164 } = require('../utils/sms');
      if (!isE164(phone)) return res.status(400).json({ error: 'Phone must be in E.164 format (+2547XXXXXXXX)' });
    } catch (e) {
      return res.status(500).json({ error: 'SMS validation error: ' + e.message });
    }
    if (!doctorAlarms[id]) doctorAlarms[id] = [];
    if (!doctorAlarms[id].includes(phone)) doctorAlarms[id].push(phone);

    // Simulate doctor becoming available after 1 minute and send SMS
    setTimeout(async () => {
      doc.available = true;
      if (doctorAlarms[id] && doctorAlarms[id].length) {
        for (const alarmPhone of doctorAlarms[id]) {
          try {
            await sendSMS(alarmPhone, `Doctor ${doc.name} is now available for booking at AfyaHealth.`);
          } catch (e) {
            console.error('SMS failed for', alarmPhone, e.message);
          }
        }
        doctorAlarms[id] = [];
      }
    }, 60000); // 1 minute

    return res.status(409).json({ error: 'Doctor is occupied. Alarm set.' });
  }
  doc.available = false;
  res.json({ status: 'booked', doctor: doc });
});

// Simulate freeing up a doctor (for demo)

router.post('/free/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const doc = doctors.find(d => d.id === id);
  if (!doc) return res.status(404).json({ error: 'Doctor not found' });
  doc.available = true;
  // Notify all users who set alarm for this doctor
  if (doctorAlarms[id] && doctorAlarms[id].length) {
    for (const phone of doctorAlarms[id]) {
      try {
        await sendSMS(phone, `Doctor ${doc.name} is now available for booking at AfyaHealth.`);
      } catch (e) {
        console.error('SMS failed for', phone, e.message);
      }
    }
    doctorAlarms[id] = [];
  }
  res.json({ status: 'available', doctor: doc });
});

module.exports = router;
