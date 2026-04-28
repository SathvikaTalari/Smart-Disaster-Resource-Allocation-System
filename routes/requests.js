const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all requests
router.get('/', async (req, res) => {
  try {
    const requests = await db.requests.find({}).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create request
router.post('/', async (req, res) => {
  try {
    const data = req.body;
    data.status = 'pending';
    data.createdAt = new Date().toISOString();

    const request = await db.requests.insert(data);

    const sevEmoji = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };
    const typeEmoji = { Medical: '🏥', Food: '🍲', Rescue: '🚁', Shelter: '🏠', Other: '📋' };

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  🚨 EMERGENCY REQUEST RECEIVED');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`  ${sevEmoji[data.severity] || '⚪'} Severity: ${(data.severity || 'unknown').toUpperCase()}`);
    console.log(`  ${typeEmoji[data.requestType] || '📋'} Type: ${data.requestType}`);
    console.log(`  👤 Name: ${data.name}`);
    console.log(`  📍 Location: ${data.location}`);
    if (data.description) console.log(`  📝 Details: ${data.description}`);
    console.log(`  ⏰ Time: ${new Date().toLocaleString()}`);
    console.log(`  🆔 ID: ${request._id}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');

    res.status(201).json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
