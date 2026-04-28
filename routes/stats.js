const express = require('express');
const router = express.Router();
const db = require('../db');

// GET aggregated stats for admin dashboard
router.get('/', async (req, res) => {
  try {
    const allZones = await db.zones.find({});
    const activeZones = await db.zones.find({ status: 'active' });
    const allResources = await db.resources.find({});
    const allocatedResources = await db.resources.find({ available: false });
    const availableResources = await db.resources.find({ available: true });
    const allRequests = await db.requests.find({});
    const pendingRequests = await db.requests.find({ status: 'pending' });
    const allShelters = await db.shelters.find({});
    const openShelters = await db.shelters.find({ status: 'open' });

    // Populate assignedZone in resources
    for (const r of allResources) {
      if (r.assignedZone) {
        const zone = await db.zones.findOne({ _id: r.assignedZone });
        r.assignedZone = zone;
      }
    }

    const zones = allZones.sort((a, b) => b.priority - a.priority);
    const recentRequests = allRequests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);

    res.json({
      stats: {
        totalZones: allZones.length,
        activeZones: activeZones.length,
        totalResources: allResources.length,
        allocatedResources: allocatedResources.length,
        availableResources: availableResources.length,
        totalRequests: allRequests.length,
        pendingRequests: pendingRequests.length,
        totalShelters: allShelters.length,
        openShelters: openShelters.length
      },
      zones,
      resources: allResources,
      recentRequests,
      shelters: allShelters
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
