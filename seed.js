const path = require('path');
const fs = require('fs');
const Datastore = require('nedb-promises');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = {
  zones: Datastore.create({ filename: path.join(dataDir, 'zones.db'), autoload: true }),
  resources: Datastore.create({ filename: path.join(dataDir, 'resources.db'), autoload: true }),
  shelters: Datastore.create({ filename: path.join(dataDir, 'shelters.db'), autoload: true }),
  requests: Datastore.create({ filename: path.join(dataDir, 'requests.db'), autoload: true })
};

// ===== Realistic Disaster Zone Data =====
const zones = [
  {
    name: 'Mumbai - Severe Flooding',
    latitude: 19.0760, longitude: 72.8777,
    peopleAffected: 45000,
    damageLevel: 9, weatherSeverity: 8,
    disasterType: 'Flood',
    description: 'Torrential rainfall has caused severe waterlogging across Western suburbs. Mithi River overflowing, Andheri subway submerged. Multiple residential colonies cut off.',
    infrastructureDamage: 'Roads submerged, railway tracks under water, power grid failures in 12 wards',
    reportedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    estimatedArea: 85 // sq km
  },
  {
    name: 'Chennai - Cyclone Michaung',
    latitude: 13.0827, longitude: 80.2707,
    peopleAffected: 32000,
    damageLevel: 8, weatherSeverity: 9,
    disasterType: 'Cyclone',
    description: 'Cyclone Michaung making landfall with wind speeds of 110 km/h. Heavy rainfall causing urban flooding. Sea surge reported along Marina Beach.',
    infrastructureDamage: 'Airport operations suspended, 30+ trees uprooted, telecom towers damaged',
    reportedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    estimatedArea: 120
  },
  {
    name: 'Kolkata - Severe Thunderstorm',
    latitude: 22.5726, longitude: 88.3639,
    peopleAffected: 18000,
    damageLevel: 7, weatherSeverity: 7,
    disasterType: 'Storm',
    description: 'Nor\'wester thunderstorm with hail. Wind speed gusts exceeding 90 km/h. Widespread power outages in Salt Lake, Rajarhat and New Town areas.',
    infrastructureDamage: 'Multiple building roofs damaged, 3 bridges declared unsafe, metro services halted',
    reportedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    estimatedArea: 55
  },
  {
    name: 'Delhi NCR - Earthquake 6.2M',
    latitude: 28.7041, longitude: 77.1025,
    peopleAffected: 78000,
    damageLevel: 10, weatherSeverity: 4,
    disasterType: 'Earthquake',
    description: 'Magnitude 6.2 earthquake with epicenter near Gurgaon. Multiple aftershocks recorded. Several high-rise buildings reported structural cracks. Metro operations halted.',
    infrastructureDamage: 'Gas pipeline rupture in sector 14, Flyover cracks on NH-8, Hospital ICU evacuated',
    reportedAt: new Date(Date.now() - 0.5 * 3600000).toISOString(),
    estimatedArea: 200
  },
  {
    name: 'Bangalore - Flash Floods & Landslide',
    latitude: 12.9716, longitude: 77.5946,
    peopleAffected: 12000,
    damageLevel: 5, weatherSeverity: 6,
    disasterType: 'Landslide',
    description: 'Flash floods in Whitefield & Bellandur areas due to lake overflow. Reports of a minor landslide near Nandi Hills blocking highway access.',
    infrastructureDamage: 'ORR waterlogged, IT parks evacuated in Marathahalli, lake breaching reported',
    reportedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    estimatedArea: 40
  },
  {
    name: 'Hyderabad - Urban Flooding',
    latitude: 17.3850, longitude: 78.4867,
    peopleAffected: 22000,
    damageLevel: 6, weatherSeverity: 5,
    disasterType: 'Flood',
    description: 'Heavy downpour causing severe waterlogging in LB Nagar, Uppal, and Hayathnagar. Musi River water levels rising dangerously.',
    infrastructureDamage: 'Storm drains collapsed in 5 areas, TSRTC depot flooded, 200+ vehicles stranded',
    reportedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    estimatedArea: 60
  },
  {
    name: 'Ahmedabad - Extreme Heatwave',
    latitude: 23.0225, longitude: 72.5714,
    peopleAffected: 8500,
    damageLevel: 3, weatherSeverity: 8,
    disasterType: 'Heatwave',
    description: 'Temperature crossing 48°C for third consecutive day. 142 heat stroke cases reported across city hospitals. Outdoor work suspended by civic body.',
    infrastructureDamage: 'Asphalt road melting on SG Highway, Water supply reduced due to reservoir depletion',
    reportedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    estimatedArea: 110
  },
  {
    name: 'Jaipur - Drought & Water Crisis',
    latitude: 26.9124, longitude: 75.7873,
    peopleAffected: 6200,
    damageLevel: 4, weatherSeverity: 3,
    disasterType: 'Drought',
    description: 'Severe drought conditions. Bisalpur Dam at 18% capacity. Water tanker rationing in effect. Crop failure reported across 3 tehsils.',
    infrastructureDamage: 'Agricultural land parched across 850 hectares, Livestock casualties reported',
    reportedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    estimatedArea: 300
  }
];

// ===== Realistic Resource Fleet =====
const resources = [
  // Ambulances
  { type: 'Ambulance', name: 'AMB-Alpha Pune', latitude: 18.5204, longitude: 73.8567, speed: 65, crew: 4, equipment: 'Advanced Life Support, Defibrillator, Oxygen' },
  { type: 'Ambulance', name: 'AMB-Bravo Nagpur', latitude: 21.1458, longitude: 79.0882, speed: 60, crew: 3, equipment: 'Basic Life Support, First Aid Kit' },
  { type: 'Ambulance', name: 'AMB-Charlie Lucknow', latitude: 26.8467, longitude: 80.9462, speed: 70, crew: 4, equipment: 'Advanced Life Support, Ventilator' },
  { type: 'Ambulance', name: 'AMB-Delta Bhopal', latitude: 23.2599, longitude: 77.4126, speed: 55, crew: 3, equipment: 'Trauma Kit, Blood Supply Unit' },
  { type: 'Ambulance', name: 'AMB-Echo Mysore', latitude: 12.2958, longitude: 76.6394, speed: 60, crew: 4, equipment: 'Pediatric Emergency Unit' },

  // Food Supply Trucks
  { type: 'Food Truck', name: 'FT-Surat Relief', latitude: 21.1702, longitude: 72.8311, speed: 45, crew: 6, equipment: '5000 meal packs, Water purifier, 2000L tanker' },
  { type: 'Food Truck', name: 'FT-Patna Supply', latitude: 25.6093, longitude: 85.1376, speed: 40, crew: 5, equipment: '3500 meal packs, Blankets, Tarpaulins' },
  { type: 'Food Truck', name: 'FT-Vizag Convoy', latitude: 17.6868, longitude: 83.2185, speed: 45, crew: 7, equipment: '4000 meal packs, Baby food, Medical supplies' },
  { type: 'Food Truck', name: 'FT-Raipur Mobile Kitchen', latitude: 21.2514, longitude: 81.6296, speed: 40, crew: 8, equipment: 'Mobile kitchen unit, 6000 meals/day capacity' },

  // Rescue Teams
  { type: 'Rescue Team', name: 'RT-NDRF Alpha Indore', latitude: 22.7196, longitude: 75.8577, speed: 50, crew: 25, equipment: 'Boats, Rope rescue, Night vision, K9 unit' },
  { type: 'Rescue Team', name: 'RT-NDRF Bravo Coimbatore', latitude: 11.0168, longitude: 76.9558, speed: 50, crew: 20, equipment: 'Flood rescue boats, Chain saws, Generators' },
  { type: 'Rescue Team', name: 'RT-NDRF Charlie Chandigarh', latitude: 30.7333, longitude: 76.7794, speed: 55, crew: 30, equipment: 'Urban SAR equipment, Heavy cranes, Medical triage' },
  { type: 'Rescue Team', name: 'RT-Army Engineers Jodhpur', latitude: 26.2389, longitude: 73.0243, speed: 45, crew: 40, equipment: 'Bridge-laying equipment, Excavators, Field hospital' },

  // Helicopters
  { type: 'Helicopter', name: 'HELI-IAF Hawk Hindon', latitude: 28.7117, longitude: 77.3590, speed: 220, crew: 6, equipment: 'Winch rescue, 12 stretchers, Thermal imaging' },
  { type: 'Helicopter', name: 'HELI-Navy Sea King Goa', latitude: 15.3004, longitude: 74.0124, speed: 200, crew: 5, equipment: 'Maritime rescue, 8 stretchers, Sonar' },

  // Medical Units
  { type: 'Medical Unit', name: 'MED-Mobile Hospital Jhansi', latitude: 25.4484, longitude: 78.5685, speed: 35, crew: 15, equipment: '50-bed field hospital, Surgery unit, Blood bank' },
  { type: 'Medical Unit', name: 'MED-Trauma Center Nashik', latitude: 20.0063, longitude: 73.7904, speed: 35, crew: 12, equipment: '30-bed ICU, X-Ray unit, Pharmacy' },
];

// ===== Realistic Shelters =====
const shelters = [
  { name: 'Wankhede Stadium Relief Camp', latitude: 19.0330, longitude: 72.8440, capacity: 5000, currentOccupancy: 2180, status: 'open', facilities: 'Medical bay, Children zone, Charging stations' },
  { name: 'Chennai Trade Centre Shelter', latitude: 13.0500, longitude: 80.2300, capacity: 3000, currentOccupancy: 1860, status: 'open', facilities: 'Hot meals, Sanitation blocks, Counseling desk' },
  { name: 'Jawaharlal Nehru Stadium Delhi', latitude: 28.5804, longitude: 77.2330, capacity: 15000, currentOccupancy: 6200, status: 'open', facilities: 'Field hospital, Army canteen, Crèche' },
  { name: 'Netaji Indoor Stadium Kolkata', latitude: 22.5400, longitude: 88.3400, capacity: 4000, currentOccupancy: 1100, status: 'open', facilities: 'Community kitchen, Generator backup, WASH facilities' },
  { name: 'LB Stadium Hyderabad', latitude: 17.4100, longitude: 78.4500, capacity: 6000, currentOccupancy: 980, status: 'open', facilities: 'Pet shelter, Lost & found desk, Mobile ATM' },
  { name: 'Sardar Patel Stadium Ahmedabad', latitude: 23.0735, longitude: 72.5955, capacity: 8000, currentOccupancy: 3400, status: 'open', facilities: 'AC zones, Elderly care, Water ATM' },
  { name: 'SMS School Complex Jaipur', latitude: 26.8926, longitude: 75.8076, capacity: 2000, currentOccupancy: 420, status: 'open', facilities: 'Water distribution, Solar power, Vocational area' }
];

// ===== Pre-seeded Emergency Requests =====
const emergencyRequests = [
  { name: 'Rajesh Kumar', location: 'Andheri West, Mumbai', requestType: 'Rescue', severity: 'critical', description: 'Family of 6 stranded on 2nd floor, water level rising', status: 'pending', createdAt: new Date(Date.now() - 45 * 60000).toISOString(), coordinates: { lat: 19.1365, lng: 72.8296 } },
  { name: 'Meena Devi', location: 'Patparganj, Delhi', requestType: 'Medical', severity: 'high', description: 'Elderly woman needs dialysis, unable to reach hospital', status: 'pending', createdAt: new Date(Date.now() - 30 * 60000).toISOString(), coordinates: { lat: 28.6293, lng: 77.2959 } },
  { name: 'Faisal Ahmed', location: 'T Nagar, Chennai', requestType: 'Food', severity: 'medium', description: 'Community of 80 people in building with no food supplies for 2 days', status: 'in-progress', createdAt: new Date(Date.now() - 120 * 60000).toISOString(), coordinates: { lat: 13.0418, lng: 80.2341 } },
  { name: 'Priya Singh', location: 'Salt Lake, Kolkata', requestType: 'Shelter', severity: 'high', description: 'House roof collapsed, family of 4 needs immediate shelter', status: 'pending', createdAt: new Date(Date.now() - 15 * 60000).toISOString(), coordinates: { lat: 22.5804, lng: 88.4119 } },
  { name: 'Anand Sharma', location: 'Miyapur, Hyderabad', requestType: 'Rescue', severity: 'critical', description: '12 workers trapped in flooded basement of commercial building', status: 'pending', createdAt: new Date(Date.now() - 10 * 60000).toISOString(), coordinates: { lat: 17.4969, lng: 78.3531 } },
];

async function seed() {
  try {
    // Clear ALL existing data
    await db.zones.remove({}, { multi: true });
    await db.resources.remove({}, { multi: true });
    await db.shelters.remove({}, { multi: true });
    await db.requests.remove({}, { multi: true });
    console.log('🗑️  Cleared existing data\n');

    // Insert zones
    const insertedZones = [];
    for (const z of zones) {
      const popScore = Math.min(z.peopleAffected / 10000, 10);
      z.priority = (popScore * 5) + (z.damageLevel * 3) + (z.weatherSeverity * 2);
      z.status = 'active';
      z.createdAt = z.reportedAt || new Date().toISOString();
      const doc = await db.zones.insert(z);
      insertedZones.push(doc);
    }
    console.log(`📍 Inserted ${insertedZones.length} disaster zones`);

    // Insert resources
    const insertedResources = [];
    for (const r of resources) {
      r.available = true;
      r.assignedZone = null;
      r.status = 'standby';
      r.deployedAt = null;
      const doc = await db.resources.insert(r);
      insertedResources.push(doc);
    }
    console.log(`🚑 Inserted ${insertedResources.length} resources (${[...new Set(resources.map(r => r.type))].join(', ')})`);

    // Insert shelters
    const insertedShelters = [];
    for (const s of shelters) {
      const doc = await db.shelters.insert(s);
      insertedShelters.push(doc);
    }
    console.log(`🏠 Inserted ${insertedShelters.length} shelters`);

    // Insert emergency requests
    const insertedRequests = [];
    for (const r of emergencyRequests) {
      const doc = await db.requests.insert(r);
      insertedRequests.push(doc);
    }
    console.log(`🚨 Inserted ${insertedRequests.length} emergency requests`);

    console.log('\n✅ Database seeded successfully!\n');

    // Print zone summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  ZONE PRIORITY REPORT');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const sorted = insertedZones.sort((a, b) => b.priority - a.priority);
    for (const zone of sorted) {
      const level = zone.priority >= 70 ? '🔴 CRITICAL' : zone.priority >= 40 ? '🟠 HIGH    ' : '🟢 MODERATE';
      console.log(`  ${level}  ${zone.priority.toFixed(1).padStart(9)} │ ${zone.name} │ ${zone.peopleAffected.toLocaleString()} people`);
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Resource breakdown
    const typeCounts = {};
    resources.forEach(r => typeCounts[r.type] = (typeCounts[r.type] || 0) + 1);
    console.log('\n  RESOURCE FLEET:');
    Object.entries(typeCounts).forEach(([type, count]) => {
      console.log(`    ${type}: ${count} units`);
    });

    const totalCapacity = shelters.reduce((s, sh) => s + sh.capacity, 0);
    const totalOccupancy = shelters.reduce((s, sh) => s + sh.currentOccupancy, 0);
    console.log(`\n  SHELTERS: ${shelters.length} locations, ${totalCapacity.toLocaleString()} total capacity, ${totalOccupancy.toLocaleString()} currently sheltered`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
