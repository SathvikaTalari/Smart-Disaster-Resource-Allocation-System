const express = require('express');
const router = express.Router();
const db = require('../db');

// Normalized priority: scales people to 0-10, then combines
// Priority = (populationScore * 5) + (damageLevel * 3) + (weatherSeverity * 2)  → range 0–100
function calculatePriority(zone) {
  const popScore = Math.min(zone.peopleAffected / 10000, 10);
  return (popScore * 5) + (zone.damageLevel * 3) + (zone.weatherSeverity * 2);
}

// GET all zones
router.get('/', async (req, res) => {
  try {
    const zones = await db.zones.find({}).sort({ priority: -1 });
    res.json(zones);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create zone
router.post('/', async (req, res) => {
  try {
    const data = req.body;
    data.priority = calculatePriority(data);
    data.status = data.status || 'active';
    data.createdAt = new Date().toISOString();
    const zone = await db.zones.insert(data);
    res.status(201).json(zone);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST recalculate priorities for all zones
router.post('/calculate-priority', async (req, res) => {
  try {
    const zones = await db.zones.find({});
    for (const zone of zones) {
      const priority = calculatePriority(zone);
      await db.zones.update({ _id: zone._id }, { $set: { priority } });
    }
    const updatedZones = await db.zones.find({}).sort({ priority: -1 });
    res.json(updatedZones);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
