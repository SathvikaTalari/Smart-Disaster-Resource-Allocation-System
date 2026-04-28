const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all shelters
router.get('/', async (req, res) => {
  try {
    const shelters = await db.shelters.find({});
    res.json(shelters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create shelter
router.post('/', async (req, res) => {
  try {
    const data = req.body;
    data.status = data.status || 'open';
    data.currentOccupancy = data.currentOccupancy || 0;
    const shelter = await db.shelters.insert(data);
    res.status(201).json(shelter);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
