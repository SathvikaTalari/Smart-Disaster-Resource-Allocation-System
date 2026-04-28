const express = require('express');
const router = express.Router();
const db = require('../db');

// Haversine distance formula (returns km)
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Determine how many resources a zone needs based on priority & population
function getResourceQuota(zone) {
  if (zone.priority >= 200) return 4;
  if (zone.priority >= 70) return 3;
  if (zone.priority >= 40) return 2;
  return 1;
}

// Score how well a resource type matches a disaster type
function getTypeSuitability(resourceType, disasterType) {
  const matrix = {
    'Earthquake': { 'Rescue Team': 1.0, 'Medical Unit': 0.9, 'Ambulance': 0.7, 'Food Truck': 0.4, 'Helicopter': 0.95 },
    'Flood':      { 'Rescue Team': 0.95, 'Helicopter': 1.0, 'Food Truck': 0.6, 'Ambulance': 0.5, 'Medical Unit': 0.6 },
    'Cyclone':    { 'Rescue Team': 0.9, 'Helicopter': 0.8, 'Medical Unit': 0.7, 'Food Truck': 0.5, 'Ambulance': 0.6 },
    'Storm':      { 'Rescue Team': 0.8, 'Ambulance': 0.7, 'Food Truck': 0.5, 'Medical Unit': 0.6, 'Helicopter': 0.7 },
    'Landslide':  { 'Rescue Team': 1.0, 'Helicopter': 0.9, 'Medical Unit': 0.7, 'Ambulance': 0.5, 'Food Truck': 0.3 },
    'Heatwave':   { 'Medical Unit': 1.0, 'Ambulance': 0.9, 'Food Truck': 0.7, 'Rescue Team': 0.2, 'Helicopter': 0.1 },
    'Drought':    { 'Food Truck': 1.0, 'Medical Unit': 0.5, 'Ambulance': 0.3, 'Rescue Team': 0.2, 'Helicopter': 0.1 },
  };
  return (matrix[disasterType] && matrix[disasterType][resourceType]) || 0.5;
}

// Calculate a composite allocation score (higher = better match)
function getAllocationScore(zone, resource) {
  const distance = haversineDistance(zone.latitude, zone.longitude, resource.latitude, resource.longitude);
  const suitability = getTypeSuitability(resource.type, zone.disasterType || 'Flood');

  // Normalize distance (closer = higher score, max ~2000km in India)
  const distanceScore = Math.max(0, 1 - (distance / 2000));

  // Composite: 40% suitability + 40% proximity + 20% crew size bonus
  const crewBonus = Math.min(1, (resource.crew || 3) / 30);
  return (suitability * 0.4) + (distanceScore * 0.4) + (crewBonus * 0.2);
}

// GET all resources
router.get('/', async (req, res) => {
  try {
    const resources = await db.resources.find({});
    for (const r of resources) {
      if (r.assignedZone) {
        const zone = await db.zones.findOne({ _id: r.assignedZone });
        r.assignedZone = zone;
      }
    }
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST allocate resources — SMART MULTI-ALLOCATION
router.post('/allocate', async (req, res) => {
  try {
    // Reset ALL resources first
    await db.resources.update({}, { $set: { available: true, assignedZone: null, status: 'standby', deployedAt: null } }, { multi: true });

    // Recalculate priorities
    const zones = await db.zones.find({ status: 'active' });
    for (const zone of zones) {
      const popScore = Math.min(zone.peopleAffected / 10000, 10);
      const priority = (popScore * 5) + (zone.damageLevel * 3) + (zone.weatherSeverity * 2);
      await db.zones.update({ _id: zone._id }, { $set: { priority } });
    }

    const sortedZones = await db.zones.find({ status: 'active' }).sort({ priority: -1 });
    const allocations = [];
    const now = new Date();

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  🧠 SMART RESOURCE ALLOCATION ENGINE ACTIVATED');
    console.log('  ⏰ ' + now.toLocaleString());
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    for (const zone of sortedZones) {
      const quota = getResourceQuota(zone);
      let assigned = 0;

      while (assigned < quota) {
        const availableResources = await db.resources.find({ available: true });
        if (availableResources.length === 0) break;

        // Score each resource for this zone
        let bestResource = null;
        let bestScore = -1;

        for (const resource of availableResources) {
          const score = getAllocationScore(zone, resource);
          if (score > bestScore) {
            bestScore = score;
            bestResource = resource;
          }
        }

        if (bestResource) {
          const distance = haversineDistance(zone.latitude, zone.longitude, bestResource.latitude, bestResource.longitude);
          const speed = bestResource.speed || 50;
          const etaHours = distance / speed;
          const etaMinutes = Math.round(etaHours * 60);

          await db.resources.update({ _id: bestResource._id }, {
            $set: {
              available: false,
              assignedZone: zone._id,
              status: 'deployed',
              deployedAt: now.toISOString()
            }
          });

          const alloc = {
            zone: {
              _id: zone._id,
              name: zone.name,
              latitude: zone.latitude,
              longitude: zone.longitude,
              priority: zone.priority,
              peopleAffected: zone.peopleAffected,
              disasterType: zone.disasterType,
              description: zone.description
            },
            resource: {
              _id: bestResource._id,
              name: bestResource.name,
              type: bestResource.type,
              latitude: bestResource.latitude,
              longitude: bestResource.longitude,
              crew: bestResource.crew || 0,
              equipment: bestResource.equipment || '',
              speed: speed
            },
            distance: Math.round(distance * 10) / 10,
            eta: etaMinutes,
            etaFormatted: etaMinutes >= 60 ? `${Math.floor(etaMinutes / 60)}h ${etaMinutes % 60}m` : `${etaMinutes}m`,
            suitabilityScore: Math.round(bestScore * 100),
            deployedAt: now.toISOString()
          };

          allocations.push(alloc);
          assigned++;

          const suitability = getTypeSuitability(bestResource.type, zone.disasterType || 'Flood');
          const suitIcon = suitability >= 0.8 ? '🟢' : suitability >= 0.5 ? '🟡' : '🔴';
          console.log(`  ✅ ${bestResource.type} "${bestResource.name}" → "${zone.name}"`);
          console.log(`     📍 ${alloc.distance} km │ ⏱️ ETA ${alloc.etaFormatted} │ ${suitIcon} Match ${Math.round(suitability * 100)}% │ 👥 Crew ${bestResource.crew || 'N/A'}`);
        } else {
          break;
        }
      }
    }

    const summary = generateAISummary(allocations, sortedZones);

    console.log(`\n  📊 Total allocations: ${allocations.length}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    res.json({ allocations, summary });
  } catch (err) {
    console.error('Allocation error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST reset all resources
router.post('/reset', async (req, res) => {
  try {
    await db.resources.update({}, { $set: { available: true, assignedZone: null, status: 'standby', deployedAt: null } }, { multi: true });
    console.log('🔄 All resources reset to standby');
    res.json({ message: 'All resources reset to available' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== AI Decision Engine (Simulated Gemini-style Report) =====
function generateAISummary(allocations, zones) {
  if (allocations.length === 0) {
    return { text: 'No allocations were made. No active zones or resources available.', sections: [] };
  }

  const highPriority = allocations.filter(a => a.zone.priority >= 70);
  const medPriority = allocations.filter(a => a.zone.priority >= 40 && a.zone.priority < 70);
  const lowPriority = allocations.filter(a => a.zone.priority < 40);
  const totalPeople = zones.reduce((sum, z) => sum + z.peopleAffected, 0);
  const totalCrew = allocations.reduce((sum, a) => sum + (a.resource.crew || 0), 0);
  const avgDistance = allocations.reduce((sum, a) => sum + a.distance, 0) / allocations.length;
  const avgETA = allocations.reduce((sum, a) => sum + a.eta, 0) / allocations.length;
  const fastestETA = Math.min(...allocations.map(a => a.eta));
  const slowestETA = Math.max(...allocations.map(a => a.eta));
  const avgSuitability = allocations.reduce((sum, a) => sum + a.suitabilityScore, 0) / allocations.length;

  // Identify unfulfilled zones (zones that didn't get full quota)
  const zoneAllocCounts = {};
  allocations.forEach(a => { zoneAllocCounts[a.zone._id] = (zoneAllocCounts[a.zone._id] || 0) + 1; });

  const sections = [];

  // Overview
  sections.push({
    title: '📊 Deployment Overview',
    content: `${allocations.length} resource units deployed across ${Object.keys(zoneAllocCounts).length} disaster zones.\n${totalCrew} total crew members mobilized.\nCovering ${totalPeople.toLocaleString()} affected civilians.`
  });

  // Response Time
  sections.push({
    title: '⏱️ Response Time Analysis',
    content: `Average ETA: ${Math.round(avgETA)} minutes\nFastest response: ${fastestETA} min\nSlowest response: ${slowestETA} min (${Math.round(slowestETA / 60)}h ${slowestETA % 60}m)\nAverage deployment distance: ${avgDistance.toFixed(0)} km\nAverage resource suitability: ${avgSuitability.toFixed(0)}%`
  });

  // Critical zones
  if (highPriority.length > 0) {
    const criticalZones = [...new Set(highPriority.map(a => a.zone.name))];
    sections.push({
      title: '🔴 Critical Zone Assessment',
      content: `${criticalZones.length} zones classified as CRITICAL:\n${criticalZones.map(z => `• ${z}`).join('\n')}\n\nThese zones have received priority resource allocation. Continuous monitoring recommended. Additional resources may be required within 2-4 hours.`
    });
  }

  // Type distribution
  const typeDist = {};
  allocations.forEach(a => { typeDist[a.resource.type] = (typeDist[a.resource.type] || 0) + 1; });
  sections.push({
    title: '🚑 Resource Distribution',
    content: Object.entries(typeDist).map(([type, count]) => `${type}: ${count} unit${count > 1 ? 's' : ''} deployed`).join('\n')
  });

  // Recommendations
  const recs = [];
  if (avgETA > 300) recs.push('• ALERT: Average response time exceeds 5 hours. Consider activating airborne assets.');
  if (highPriority.length > 3) recs.push('• Multiple critical zones detected. Request additional NDRF battalions from neighboring states.');
  recs.push('• Establish forward operating bases near high-priority zones to reduce future response times.');
  recs.push('• Activate satellite imagery monitoring for evolving flood/landslide boundaries.');
  if (totalPeople > 100000) recs.push('• URGENT: Over 100,000 affected. Escalate to National Disaster Management Authority (NDMA).');

  sections.push({
    title: '💡 AI Recommendations',
    content: recs.join('\n')
  });

  const text = sections.map(s => `${s.title}\n${s.content}`).join('\n\n');
  return { text, sections };
}

module.exports = router;
