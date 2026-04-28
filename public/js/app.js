// ===== SDRAS Frontend Application =====
// Smart Disaster Resource Allocation System

const API_BASE = '';

// ===== Map Initialization =====
const map = L.map('map', {
  zoomControl: false,
  attributionControl: false
}).setView([22.0, 78.0], 5);

L.control.zoom({ position: 'topright' }).addTo(map);
L.control.attribution({ position: 'bottomleft', prefix: false }).addAttribution(
  '&copy; <a href="https://www.openstreetmap.org">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
).addTo(map);

// Dark map tiles
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  subdomains: 'abcd',
  maxZoom: 19
}).addTo(map);

// Layer groups
const zoneLayerGroup = L.layerGroup().addTo(map);
const resourceLayerGroup = L.layerGroup().addTo(map);
const shelterLayerGroup = L.layerGroup().addTo(map);
const allocationLayerGroup = L.layerGroup().addTo(map);

// State
let zonesData = [];
let resourcesData = [];
let sheltersData = [];
let activityLog = [];

// ===== Live Clock =====
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  const secs = String(now.getSeconds()).padStart(2, '0');
  const el = document.getElementById('clockTime');
  if (el) el.textContent = `${hours}:${mins}:${secs} IST`;
}
setInterval(updateClock, 1000);
updateClock();

// ===== Toast Notifications =====
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span class="toast-message">${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}

// ===== Loading =====
function setLoading(active, text = 'Processing...') {
  document.getElementById('loadingOverlay').classList.toggle('active', active);
  document.getElementById('loadingText').textContent = text;
}

// ===== Activity Feed =====
function addActivity(icon, text, type = 'info') {
  const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  activityLog.unshift({ icon, text, time, type });
  if (activityLog.length > 30) activityLog.pop();
  renderActivityFeed();
}

function renderActivityFeed() {
  const feed = document.getElementById('activityFeed');
  const title = document.getElementById('activityTitle');
  if (activityLog.length === 0) {
    feed.innerHTML = '';
    title.style.display = 'none';
    return;
  }
  title.style.display = 'block';
  feed.innerHTML = activityLog.slice(0, 12).map((a, i) => `
    <div class="activity-item ${i === 0 ? 'new' : ''}" style="animation-delay:${i * 0.05}s">
      <span class="activity-icon">${a.icon}</span>
      <div class="activity-body">
        <span class="activity-text">${a.text}</span>
        <span class="activity-time">${a.time}</span>
      </div>
    </div>
  `).join('');
}

// ===== Priority Helpers =====
function getPriorityLevel(priority) {
  if (priority >= 70) return 'high';
  if (priority >= 40) return 'medium';
  return 'low';
}

function getPriorityLabel(priority) {
  if (priority >= 200) return 'CRITICAL';
  if (priority >= 70) return 'HIGH';
  if (priority >= 40) return 'ELEVATED';
  return 'MODERATE';
}

function getPriorityColor(priority) {
  if (priority >= 70) return '#ef4444';
  if (priority >= 40) return '#f97316';
  return '#22c55e';
}

function getZoneRadius(zone) {
  // Scale radius by estimated area (km to meters)
  const base = (zone.estimatedArea || 50) * 500;
  return Math.max(15000, Math.min(base, 80000));
}

// ===== Custom Markers =====
function createEmojiIcon(emoji, size = 28) {
  return L.divIcon({
    html: `<div class="custom-marker" style="font-size:${size}px;">${emoji}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    className: ''
  });
}

function createLabeledIcon(emoji, label, color) {
  return L.divIcon({
    html: `<div class="labeled-marker">
      <div class="marker-emoji" style="font-size:24px;">${emoji}</div>
      <div class="marker-label" style="background:${color};">${label}</div>
    </div>`,
    iconSize: [40, 50],
    iconAnchor: [20, 50],
    className: ''
  });
}

const resourceEmoji = {
  'Ambulance': '🚑',
  'Food Truck': '🚚',
  'Rescue Team': '🚁',
  'Helicopter': '🟠',
  'Medical Unit': '🏥'
};

const disasterEmoji = {
  'Flood': '🌊',
  'Cyclone': '🌀',
  'Earthquake': '🏚️',
  'Storm': '⛈️',
  'Landslide': '🏔️',
  'Heatwave': '🔥',
  'Drought': '☀️'
};

// ===== Time Ago =====
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ${mins % 60}m ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function formatNumber(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toString();
}

// ===== Load Zones =====
async function loadZones() {
  try {
    setLoading(true, 'Scanning disaster zones...');
    document.getElementById('btnLoadZones').disabled = true;

    addActivity('📡', 'Initiating disaster zone scan...', 'info');

    await fetch(`${API_BASE}/api/zones/calculate-priority`, { method: 'POST' });

    const [zoneRes, resRes, shelterRes] = await Promise.all([
      fetch(`${API_BASE}/api/zones`),
      fetch(`${API_BASE}/api/resources`),
      fetch(`${API_BASE}/api/shelters`)
    ]);

    zonesData = await zoneRes.json();
    resourcesData = await resRes.json();
    sheltersData = await shelterRes.json();

    // Stagger zone rendering for dramatic effect
    setLoading(true, 'Mapping disaster zones...');
    await renderZonesAnimated();

    renderResourcesOnMap();
    renderSheltersOnMap();
    renderZoneList();
    updateStats();

    document.getElementById('btnAllocate').disabled = false;
    document.getElementById('btnLoadZones').disabled = false;

    const totalPeople = zonesData.reduce((s, z) => s + z.peopleAffected, 0);
    addActivity('🌍', `${zonesData.length} disaster zones detected — ${totalPeople.toLocaleString()} people affected`, 'warning');
    addActivity('🚑', `${resourcesData.length} resources on standby`, 'info');
    addActivity('🏠', `${sheltersData.length} emergency shelters operational`, 'info');

    showToast(`Situation loaded: ${zonesData.length} zones, ${formatNumber(totalPeople)} affected`, 'success');
  } catch (err) {
    console.error(err);
    showToast('Failed to connect to SDRAS server', 'error');
    document.getElementById('btnLoadZones').disabled = false;
  } finally {
    setLoading(false);
  }
}

// ===== Animated zone rendering =====
async function renderZonesAnimated() {
  zoneLayerGroup.clearLayers();

  for (let i = 0; i < zonesData.length; i++) {
    const zone = zonesData[i];
    renderSingleZone(zone);
    await new Promise(r => setTimeout(r, 120)); // stagger
  }
}

function renderSingleZone(zone) {
  const color = getPriorityColor(zone.priority);
  const level = getPriorityLevel(zone.priority);
  const radius = getZoneRadius(zone);
  const emoji = disasterEmoji[zone.disasterType] || '⚠️';

  // Outer glow ring
  L.circle([zone.latitude, zone.longitude], {
    radius: radius * 1.3,
    color: color,
    fillColor: color,
    fillOpacity: 0.05,
    weight: 1,
    opacity: 0.3,
    className: level === 'high' ? 'pulse-ring' : ''
  }).addTo(zoneLayerGroup);

  // Main zone circle
  const circle = L.circle([zone.latitude, zone.longitude], {
    radius: radius,
    color: color,
    fillColor: color,
    fillOpacity: 0.12,
    weight: 2,
    opacity: 0.7
  }).addTo(zoneLayerGroup);

  // Center icon
  const icon = createEmojiIcon(emoji, 28);
  L.marker([zone.latitude, zone.longitude], { icon }).addTo(zoneLayerGroup);

  // Rich popup
  const reported = zone.reportedAt ? timeAgo(zone.reportedAt) : 'N/A';
  circle.bindPopup(`
    <div class="popup-header ${level}">
      <span>${emoji}</span>
      <div>
        <div class="popup-title">${zone.name}</div>
        <span class="popup-badge ${level}">${getPriorityLabel(zone.priority)} — ${zone.priority.toFixed(1)}</span>
      </div>
    </div>
    <div class="popup-body">
      <p class="popup-desc">${zone.description || 'No details available.'}</p>
      <div class="popup-grid">
        <div class="popup-stat">
          <span class="popup-stat-value">${zone.peopleAffected.toLocaleString()}</span>
          <span class="popup-stat-label">People Affected</span>
        </div>
        <div class="popup-stat">
          <span class="popup-stat-value">${zone.damageLevel}/10</span>
          <span class="popup-stat-label">Damage Level</span>
        </div>
        <div class="popup-stat">
          <span class="popup-stat-value">${zone.weatherSeverity}/10</span>
          <span class="popup-stat-label">Weather Severity</span>
        </div>
        <div class="popup-stat">
          <span class="popup-stat-value">${zone.estimatedArea || '—'} km²</span>
          <span class="popup-stat-label">Affected Area</span>
        </div>
      </div>
      ${zone.infrastructureDamage ? `<div class="popup-infra">🏗️ <strong>Infrastructure:</strong> ${zone.infrastructureDamage}</div>` : ''}
      <div class="popup-footer">
        <span>🕐 Reported ${reported}</span>
        <span>📍 ${zone.latitude.toFixed(4)}, ${zone.longitude.toFixed(4)}</span>
      </div>
    </div>
  `, { maxWidth: 380, className: 'rich-popup' });
}

// ===== Render Resources on Map =====
function renderResourcesOnMap() {
  resourceLayerGroup.clearLayers();

  resourcesData.forEach(resource => {
    if (resource.available) {
      const emoji = resourceEmoji[resource.type] || '📦';
      const icon = createLabeledIcon(emoji, resource.type.split(' ')[0], '#3b82f6');
      const marker = L.marker([resource.latitude, resource.longitude], { icon }).addTo(resourceLayerGroup);

      marker.bindPopup(`
        <div class="popup-header info">
          <span>${emoji}</span>
          <div>
            <div class="popup-title">${resource.name}</div>
            <span class="popup-badge available">● STANDBY</span>
          </div>
        </div>
        <div class="popup-body">
          <div class="popup-grid">
            <div class="popup-stat"><span class="popup-stat-value">${resource.type}</span><span class="popup-stat-label">Unit Type</span></div>
            <div class="popup-stat"><span class="popup-stat-value">${resource.crew || '—'}</span><span class="popup-stat-label">Crew Size</span></div>
            <div class="popup-stat"><span class="popup-stat-value">${resource.speed || '—'} km/h</span><span class="popup-stat-label">Speed</span></div>
          </div>
          ${resource.equipment ? `<div class="popup-infra">🛠️ <strong>Equipment:</strong> ${resource.equipment}</div>` : ''}
        </div>
      `, { maxWidth: 340, className: 'rich-popup' });
    }
  });
}

// ===== Render Shelters on Map =====
function renderSheltersOnMap() {
  shelterLayerGroup.clearLayers();

  sheltersData.forEach(shelter => {
    const icon = createLabeledIcon('🏠', 'Shelter', '#8b5cf6');
    const marker = L.marker([shelter.latitude, shelter.longitude], { icon }).addTo(shelterLayerGroup);

    const occupancyPct = Math.round((shelter.currentOccupancy / shelter.capacity) * 100);
    const barColor = occupancyPct > 80 ? '#ef4444' : occupancyPct > 50 ? '#f97316' : '#22c55e';
    const remaining = shelter.capacity - shelter.currentOccupancy;

    marker.bindPopup(`
      <div class="popup-header shelter">
        <span>🏠</span>
        <div>
          <div class="popup-title">${shelter.name}</div>
          <span class="popup-badge ${shelter.status}">● ${shelter.status.toUpperCase()}</span>
        </div>
      </div>
      <div class="popup-body">
        <div class="popup-grid">
          <div class="popup-stat"><span class="popup-stat-value">${shelter.currentOccupancy.toLocaleString()}</span><span class="popup-stat-label">Sheltered</span></div>
          <div class="popup-stat"><span class="popup-stat-value">${shelter.capacity.toLocaleString()}</span><span class="popup-stat-label">Capacity</span></div>
          <div class="popup-stat"><span class="popup-stat-value" style="color:${remaining < 500 ? '#ef4444' : '#22c55e'}">${remaining.toLocaleString()}</span><span class="popup-stat-label">Spots Left</span></div>
        </div>
        <div style="margin-top:8px; background:rgba(255,255,255,0.08); border-radius:6px; height:8px; overflow:hidden;">
          <div style="width:${occupancyPct}%; height:100%; background:${barColor}; border-radius:6px; transition: width 1s ease;"></div>
        </div>
        <div style="font-size:11px; color:#64748b; margin-top:3px; display:flex; justify-content:space-between;">
          <span>${occupancyPct}% occupied</span>
          <span>${remaining < 500 ? '⚠️ Nearly full' : '✅ Available'}</span>
        </div>
        ${shelter.facilities ? `<div class="popup-infra" style="margin-top:8px;">🏗️ <strong>Facilities:</strong> ${shelter.facilities}</div>` : ''}
      </div>
    `, { maxWidth: 360, className: 'rich-popup' });
  });
}

// ===== Render Zone List in Sidebar =====
function renderZoneList() {
  const container = document.getElementById('zoneList');
  container.innerHTML = '';

  zonesData.forEach(zone => {
    const level = getPriorityLevel(zone.priority);
    const emoji = disasterEmoji[zone.disasterType] || '⚠️';
    const item = document.createElement('div');
    item.className = 'zone-item';
    item.innerHTML = `
      <span class="zone-dot ${level}"></span>
      <div class="zone-info">
        <div class="zone-name">${emoji} ${zone.name}</div>
        <div class="zone-meta">👥 ${zone.peopleAffected.toLocaleString()} affected • ${zone.disasterType || 'Unknown'}</div>
      </div>
      <span class="zone-priority-badge ${level}">${zone.priority.toFixed(0)}</span>
    `;
    item.onclick = () => {
      map.flyTo([zone.latitude, zone.longitude], 9, { duration: 1.5 });
    };
    container.appendChild(item);
  });
}

// ===== Animated Counter =====
function animateCounter(elementId, target) {
  const el = document.getElementById(elementId);
  const start = parseInt(el.textContent) || 0;
  const diff = target - start;
  const duration = 800;
  const startTime = Date.now();

  function tick() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(start + diff * eased);
    el.textContent = current >= 1000 ? formatNumber(current) : current;
    if (progress < 1) requestAnimationFrame(tick);
  }
  tick();
}

// ===== Update Stats =====
function updateStats() {
  const totalPeople = zonesData.reduce((s, z) => s + z.peopleAffected, 0);
  animateCounter('statZones', zonesData.length);
  animateCounter('statHighPriority', zonesData.filter(z => z.priority >= 70).length);
  animateCounter('statResources', resourcesData.length);
  animateCounter('statAllocated', resourcesData.filter(r => !r.available).length);
  animateCounter('statShelters', sheltersData.length);

  // People affected special formatting
  const el = document.getElementById('statPeopleAffected');
  const formatted = totalPeople >= 1000 ? (totalPeople / 1000).toFixed(1) + 'K' : totalPeople;
  el.textContent = formatted;
}

// ===== Allocate Resources =====
async function allocateResources() {
  try {
    setLoading(true, '🧠 Running smart allocation engine...');
    const btn = document.getElementById('btnAllocate');
    btn.disabled = true;

    addActivity('🧠', 'AI allocation engine activated — analyzing zone priorities...', 'info');

    const res = await fetch(`${API_BASE}/api/resources/allocate`, { method: 'POST' });
    const data = await res.json();

    allocationLayerGroup.clearLayers();
    resourceLayerGroup.clearLayers();

    setLoading(true, '📡 Deploying resources...');

    // Draw allocations with staggered animation
    for (let i = 0; i < data.allocations.length; i++) {
      const alloc = data.allocations[i];
      await drawAllocation(alloc, i);
      await new Promise(r => setTimeout(r, 200));
    }

    // Refresh resource data
    const resRes = await fetch(`${API_BASE}/api/resources`);
    resourcesData = await resRes.json();
    updateStats();

    // Show AI summary
    if (data.summary) {
      renderAISummary(data.summary);
    }

    // Activity feed
    data.allocations.forEach(alloc => {
      const emoji = resourceEmoji[alloc.resource.type] || '📦';
      addActivity(emoji, `${alloc.resource.name} → ${alloc.zone.name} (${alloc.etaFormatted} ETA, ${alloc.distance} km)`, 'success');
    });

    btn.disabled = false;
    showToast(`${data.allocations.length} resources deployed across ${new Set(data.allocations.map(a => a.zone._id)).size} zones`, 'success');
  } catch (err) {
    console.error(err);
    showToast('Allocation failed. Check server connection.', 'error');
    document.getElementById('btnAllocate').disabled = false;
  } finally {
    setLoading(false);
  }
}

// ===== Draw Single Allocation =====
async function drawAllocation(alloc, index) {
  const zonePos = [alloc.zone.latitude, alloc.zone.longitude];
  const resPos = [alloc.resource.latitude, alloc.resource.longitude];
  const color = getPriorityColor(alloc.zone.priority);
  const emoji = resourceEmoji[alloc.resource.type] || '📦';

  // Animated curved line
  const midLat = (zonePos[0] + resPos[0]) / 2;
  const midLng = (zonePos[1] + resPos[1]) / 2;
  // offset perpendicular to create a slight curve
  const offset = (zonePos[0] - resPos[0]) * 0.1;
  const curvePoint = [midLat + offset * 0.3, midLng - offset * 0.3];

  const latlngs = [resPos, curvePoint, zonePos];

  L.polyline(latlngs, {
    color: color,
    weight: 2,
    opacity: 0.6,
    dashArray: '6, 8',
    smoothFactor: 2
  }).addTo(allocationLayerGroup);

  // Resource marker at source
  const icon = createLabeledIcon(emoji, 'EN ROUTE', color);
  const marker = L.marker(resPos, { icon }).addTo(allocationLayerGroup);

  // Midpoint ETA badge
  const etaIcon = L.divIcon({
    html: `<div class="eta-badge" style="border-color:${color};">${alloc.etaFormatted}</div>`,
    iconSize: [60, 24],
    iconAnchor: [30, 12],
    className: ''
  });
  L.marker(curvePoint, { icon: etaIcon }).addTo(allocationLayerGroup);

  // Rich deployment popup
  const level = getPriorityLevel(alloc.zone.priority);
  marker.bindPopup(`
    <div class="popup-header deployed">
      <span>${emoji}</span>
      <div>
        <div class="popup-title">${alloc.resource.name}</div>
        <span class="popup-badge deployed-badge">🟢 DEPLOYED</span>
      </div>
    </div>
    <div class="popup-body">
      <div class="popup-deploy-target">
        <span>→ Deploying to:</span>
        <strong>${alloc.zone.name}</strong>
      </div>
      <div class="popup-grid">
        <div class="popup-stat"><span class="popup-stat-value">${alloc.resource.type}</span><span class="popup-stat-label">Unit Type</span></div>
        <div class="popup-stat"><span class="popup-stat-value">${alloc.resource.crew || '—'}</span><span class="popup-stat-label">Crew</span></div>
        <div class="popup-stat"><span class="popup-stat-value">${alloc.distance} km</span><span class="popup-stat-label">Distance</span></div>
        <div class="popup-stat"><span class="popup-stat-value">${alloc.etaFormatted}</span><span class="popup-stat-label">ETA</span></div>
        <div class="popup-stat"><span class="popup-stat-value">${alloc.resource.speed || '—'} km/h</span><span class="popup-stat-label">Speed</span></div>
        <div class="popup-stat"><span class="popup-stat-value">${alloc.suitabilityScore}%</span><span class="popup-stat-label">Match Score</span></div>
      </div>
      ${alloc.resource.equipment ? `<div class="popup-infra">🛠️ ${alloc.resource.equipment}</div>` : ''}
    </div>
  `, { maxWidth: 360, className: 'rich-popup' });
}

// ===== Render AI Summary =====
function renderAISummary(summary) {
  const aiPanel = document.getElementById('aiPanel');
  const content = document.getElementById('aiContent');

  if (typeof summary === 'string') {
    content.innerHTML = `<p>${summary}</p>`;
  } else if (summary.sections) {
    content.innerHTML = summary.sections.map(section => `
      <div class="ai-section">
        <div class="ai-section-title">${section.title}</div>
        <div class="ai-section-content">${section.content.replace(/\n/g, '<br>')}</div>
      </div>
    `).join('');
  }

  aiPanel.classList.add('visible');
  addActivity('🤖', 'AI analysis complete — decision report generated', 'info');
}

// ===== Reset Resources =====
async function resetResources() {
  try {
    setLoading(true, 'Recalling all units...');
    await fetch(`${API_BASE}/api/resources/reset`, { method: 'POST' });

    allocationLayerGroup.clearLayers();
    document.getElementById('aiPanel').classList.remove('visible');

    const resRes = await fetch(`${API_BASE}/api/resources`);
    resourcesData = await resRes.json();
    renderResourcesOnMap();
    updateStats();

    addActivity('🔄', 'All resources recalled to standby positions', 'info');
    showToast('All units recalled to base — ready for redeployment', 'info');
  } catch (err) {
    console.error(err);
    showToast('Reset failed', 'error');
  } finally {
    setLoading(false);
  }
}

// ===== Emergency Request =====
async function submitEmergencyRequest(event) {
  event.preventDefault();

  const name = document.getElementById('reqName').value.trim();
  const location = document.getElementById('reqLocation').value.trim();
  const requestType = document.getElementById('reqType').value;
  const severity = document.getElementById('reqSeverity').value;
  const description = document.getElementById('reqDescription').value.trim();

  if (!name || !location || !requestType || !severity) {
    showToast('Please fill all required fields', 'warning');
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, location, requestType, severity, description })
    });

    if (res.ok) {
      const data = await res.json();
      const sevEmoji = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };
      showToast(`Emergency request transmitted — ID: ${data._id.substring(0, 8)}`, 'success');
      addActivity('🚨', `${sevEmoji[severity] || ''} ${requestType} request from ${name} at ${location}`, 'warning');
      document.getElementById('emergencyForm').reset();
    } else {
      throw new Error('Failed');
    }
  } catch (err) {
    console.error(err);
    showToast('Transmission failed — retry', 'error');
  }
}

// ===== Initialize =====
console.log('🛡️ SDRAS Dashboard v2.0 Initialized');
console.log('🗺️ Map ready — click "Load Disaster Zones" to begin');
addActivity('🛡️', 'SDRAS Command Center online', 'info');
