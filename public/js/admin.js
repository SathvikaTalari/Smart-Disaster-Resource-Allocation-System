// ===== SDRAS Admin Dashboard =====

const API_BASE = '';

function formatNumber(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toString();
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ${mins % 60}m ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

async function loadAdminData() {
  try {
    const res = await fetch(`${API_BASE}/api/stats`);
    const data = await res.json();

    // Update stat cards
    document.getElementById('statTotalZones').textContent = data.stats.totalZones;
    document.getElementById('statActiveZones').textContent = data.stats.activeZones;
    document.getElementById('statTotalResources').textContent = data.stats.totalResources;
    document.getElementById('statAllocated').textContent = data.stats.allocatedResources;
    document.getElementById('statAvailable').textContent = data.stats.availableResources;
    document.getElementById('statPendingRequests').textContent = data.stats.pendingRequests;
    document.getElementById('statShelters').textContent = data.stats.openShelters;
    document.getElementById('statTotalRequests').textContent = data.stats.totalRequests;

    // === Zones table ===
    const zonesBody = document.getElementById('zonesTableBody');
    if (data.zones.length === 0) {
      zonesBody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted);">No zones found. Run the seeder first.</td></tr>';
    } else {
      const disasterEmoji = { Flood: '🌊', Cyclone: '🌀', Earthquake: '🏚️', Storm: '⛈️', Landslide: '🏔️', Heatwave: '🔥', Drought: '☀️' };
      zonesBody.innerHTML = data.zones.map(zone => {
        const level = zone.priority >= 70 ? 'high' : zone.priority >= 40 ? 'medium' : 'low';
        const label = zone.priority >= 200 ? 'CRITICAL' : zone.priority >= 70 ? 'HIGH' : zone.priority >= 40 ? 'ELEVATED' : 'MODERATE';
        const emoji = disasterEmoji[zone.disasterType] || '⚠️';
        return `
          <tr>
            <td><strong>${emoji} ${zone.name}</strong></td>
            <td>${zone.disasterType || '—'}</td>
            <td>${zone.peopleAffected.toLocaleString()}</td>
            <td>${zone.damageLevel}/10</td>
            <td>${zone.weatherSeverity}/10</td>
            <td><span class="popup-badge ${level}">${zone.priority.toFixed(1)} — ${label}</span></td>
            <td><span class="status-badge ${zone.status}">${zone.status}</span></td>
          </tr>
        `;
      }).join('');
    }

    // === Resources table ===
    const resourcesBody = document.getElementById('resourcesTableBody');
    if (data.resources.length === 0) {
      resourcesBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No resources found.</td></tr>';
    } else {
      const typeIcons = { Ambulance: '🚑', 'Food Truck': '🚚', 'Rescue Team': '🚁', Helicopter: '🟠', 'Medical Unit': '🏥' };
      resourcesBody.innerHTML = data.resources.map(resource => {
        const status = resource.available ? (resource.status || 'standby') : (resource.status || 'deployed');
        const assignedTo = resource.assignedZone ? resource.assignedZone.name : '—';
        return `
          <tr>
            <td><strong>${typeIcons[resource.type] || '📦'} ${resource.name}</strong></td>
            <td>${resource.type}</td>
            <td>${resource.crew || '—'}</td>
            <td><span class="status-badge ${status}">${status}</span></td>
            <td>${assignedTo}</td>
            <td style="max-width:200px; font-size:11px; color:var(--text-muted); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${resource.equipment || '—'}</td>
          </tr>
        `;
      }).join('');
    }

    // === Shelters table ===
    const sheltersBody = document.getElementById('sheltersTableBody');
    if (data.shelters.length === 0) {
      sheltersBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No shelters found.</td></tr>';
    } else {
      sheltersBody.innerHTML = data.shelters.map(shelter => {
        const pct = Math.round((shelter.currentOccupancy / shelter.capacity) * 100);
        const remaining = shelter.capacity - shelter.currentOccupancy;
        return `
          <tr>
            <td><strong>🏠 ${shelter.name}</strong></td>
            <td>${shelter.capacity.toLocaleString()}</td>
            <td>
              ${shelter.currentOccupancy.toLocaleString()} (${pct}%)
              <div style="margin-top:4px; background:rgba(255,255,255,0.1); border-radius:3px; height:5px; overflow:hidden; width:120px;">
                <div style="width:${pct}%; height:100%; background:${pct > 80 ? '#ef4444' : pct > 50 ? '#f97316' : '#22c55e'}; border-radius:3px; transition:width 1s ease;"></div>
              </div>
            </td>
            <td style="color:${remaining < 500 ? 'var(--accent-red)' : 'var(--accent-green)'}">${remaining.toLocaleString()} spots</td>
            <td><span class="status-badge ${shelter.status}">${shelter.status}</span></td>
          </tr>
        `;
      }).join('');
    }

    // === Requests table ===
    const requestsBody = document.getElementById('requestsTableBody');
    if (data.recentRequests.length === 0) {
      requestsBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No emergency requests yet.</td></tr>';
    } else {
      const typeIcons = { Medical: '🏥', Food: '🍲', Rescue: '🚁', Shelter: '🏠', Other: '📋' };
      requestsBody.innerHTML = data.recentRequests.map(req => {
        return `
          <tr>
            <td><strong>${req.name}</strong></td>
            <td>${req.location}</td>
            <td>${typeIcons[req.requestType] || ''} ${req.requestType}</td>
            <td><span class="status-badge ${req.severity || 'medium'}">${(req.severity || 'medium').toUpperCase()}</span></td>
            <td><span class="status-badge ${req.status}">${req.status}</span></td>
            <td title="${new Date(req.createdAt).toLocaleString()}">${timeAgo(req.createdAt)}</td>
          </tr>
        `;
      }).join('');
    }

  } catch (err) {
    console.error('Failed to load admin data:', err);
  }
}

// Load data on page load
loadAdminData();

// Auto-refresh every 10 seconds
setInterval(loadAdminData, 10000);

console.log('📊 SDRAS Admin Dashboard v2.0 — Auto-refreshing every 10s');
