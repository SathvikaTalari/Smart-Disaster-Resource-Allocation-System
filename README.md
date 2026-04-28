<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/NeDB-Embedded_DB-4479A1?style=for-the-badge&logo=databricks&logoColor=white" alt="NeDB" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License" />
</p>

<h1 align="center">🛡️ Smart Disaster Resource Allocation System (SDRAS)</h1>

<p align="center">
  <strong>An intelligent, real-time disaster relief coordination platform that uses priority-based allocation algorithms to deploy emergency resources — ambulances, rescue teams, helicopters, food trucks, and medical units — to disaster zones across India.</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-smart-allocation-engine">Algorithm</a> •
  <a href="#-contributing">Contributing</a>
</p>

---

## 📋 Overview

SDRAS is a full-stack web application designed to simulate and manage disaster relief operations. It features an **interactive dark-themed map dashboard** powered by Leaflet.js, a **smart allocation engine** that scores and deploys resources based on proximity, disaster type suitability, and zone priority, and an **admin command center** for monitoring all operations in real time.

The system is pre-seeded with **realistic disaster scenarios across Indian cities** including floods in Mumbai, cyclones in Chennai, earthquakes in Delhi NCR, and more — making it ready to demo out of the box.

---

## ✨ Features

### 🗺️ Interactive Map Dashboard
- Dark-themed map with real-time disaster zone visualization
- Color-coded zones by severity (**Critical** 🔴 / **High** 🟠 / **Moderate** 🟢)
- Animated zone rendering with pulsing rings for critical areas
- Rich popup cards with detailed zone statistics, infrastructure damage, and timestamps
- Deployment route lines with midpoint ETA badges

### 🧠 Smart Allocation Engine
- **Multi-factor scoring algorithm** that considers:
  - 📍 Geographic proximity (Haversine distance)
  - 🎯 Disaster-type suitability matrix (e.g., Helicopters → Floods, Medical Units → Heatwaves)
  - 👥 Crew size bonus
- Priority-based quota system — critical zones receive more resources
- Automated resource-to-zone matching with deployment tracking

### 🤖 AI Decision Engine Report
- Auto-generated deployment summaries after allocation
- Response time analysis (avg ETA, fastest/slowest response)
- Critical zone assessments and resource distribution breakdown
- Actionable recommendations (e.g., activating airborne assets, escalating to NDMA)

### 🚨 Emergency Request System
- Public-facing SOS form with severity levels (Critical/High/Medium/Low)
- Request types: Medical, Food & Water, Rescue, Shelter, Other
- Live activity feed tracking all system events

### 📊 Admin Command Center
- Comprehensive dashboard with 8 real-time stat cards
- Disaster zones priority report table
- Resource fleet deployment status
- Emergency shelter capacity monitoring with occupancy bars
- SOS request feed with status tracking

### 🏠 Shelter Management
- Track shelter occupancy vs. capacity
- Visual occupancy bars with color-coded warnings
- Facilities listing per shelter

---

## 🛠️ Tech Stack

| Layer        | Technology                                                                 |
|--------------|---------------------------------------------------------------------------|
| **Backend**  | [Node.js](https://nodejs.org/) + [Express.js](https://expressjs.com/) 4.x |
| **Database** | [NeDB](https://github.com/bajankristansen/nedb-promises) (embedded, file-based — zero config) |
| **Frontend** | Vanilla HTML5, CSS3, JavaScript (ES6+)                                    |
| **Maps**     | [Leaflet.js](https://leafletjs.com/) 1.9 with CARTO dark basemap tiles    |
| **Styling**  | Custom CSS with glassmorphism, CSS animations, and dark theme              |
| **Others**   | [node-fetch](https://github.com/node-fetch/node-fetch), [dotenv](https://github.com/motdotla/dotenv), [cors](https://github.com/expressjs/cors), [nodemon](https://nodemon.io/) (dev) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **npm** (comes with Node.js)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/smart-disaster-resource-allocation-system.git
cd smart-disaster-resource-allocation-system

# 2. Install dependencies
npm install

# 3. Configure environment variables
#    Create a .env file (or use the existing one)
cp .env.example .env
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
```

> **Note:** The application uses NeDB (an embedded file-based database), so **no external database setup is required**. Data files are auto-created in the `./data/` directory.

### Seed the Database

Populate the database with realistic disaster scenarios:

```bash
npm run seed
```

This creates:
- **8 disaster zones** — Mumbai floods, Chennai cyclone, Delhi earthquake, Kolkata storm, Bangalore landslide, Hyderabad flooding, Ahmedabad heatwave, Jaipur drought
- **17 resource units** — Ambulances, Food Trucks, Rescue Teams, Helicopters, Medical Units
- **7 emergency shelters** — Major stadiums and venues across India
- **5 emergency requests** — Pre-seeded SOS calls

### Start the Server

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

### Access the Application

| Page               | URL                                |
|--------------------|------------------------------------|
| 🗺️ Map Dashboard   | `http://localhost:3000`             |
| 📊 Admin Dashboard | `http://localhost:3000/admin.html`  |

---

## 🏗️ Architecture

### Project Structure

```
smart-disaster-resource-allocation-system/
├── server.js              # Express server entry point
├── db.js                  # NeDB database initialization (4 collections)
├── seed.js                # Database seeder with realistic Indian disaster data
├── .env                   # Environment configuration
├── package.json
│
├── models/                # Mongoose schemas (reference models)
│   ├── Zone.js            # Disaster zone schema
│   ├── Resource.js        # Resource unit schema
│   ├── Shelter.js         # Emergency shelter schema
│   └── EmergencyRequest.js# SOS request schema
│
├── routes/                # Express API routes
│   ├── zones.js           # Zone CRUD + priority calculation
│   ├── resources.js       # Resource management + allocation engine
│   ├── shelters.js        # Shelter CRUD
│   ├── requests.js        # Emergency request management
│   └── stats.js           # Aggregated stats for admin dashboard
│
├── public/                # Static frontend assets
│   ├── index.html         # Main map dashboard
│   ├── admin.html         # Admin command center
│   ├── css/
│   │   └── style.css      # Full design system (dark theme, glassmorphism)
│   └── js/
│       ├── app.js         # Main dashboard logic (map, allocation, activity feed)
│       └── admin.js       # Admin dashboard logic (tables, stats)
│
└── data/                  # NeDB data files (auto-generated)
    ├── zones.db
    ├── resources.db
    ├── shelters.db
    └── requests.db
```

### Data Flow

```
┌─────────────┐     REST API      ┌──────────────┐     NeDB      ┌───────────┐
│   Frontend   │ ◄──────────────► │  Express.js   │ ◄──────────► │  ./data/  │
│  (Leaflet +  │                  │   Server      │              │  *.db     │
│   Vanilla JS)│                  │               │              │  files    │
└─────────────┘                   └──────────────┘              └───────────┘
       │                                 │
       │  Load Zones                     │  Priority Calculation
       │  Smart Allocate                 │  Haversine Distance
       │  Submit SOS                     │  Suitability Matrix
       │  Reset Deployments              │  AI Summary Generation
       ▼                                 ▼
```

---

## 🧠 Smart Allocation Engine

The heart of SDRAS is the **multi-factor allocation algorithm** in `routes/resources.js`:

### 1. Priority Scoring (Zone)

Each disaster zone is assigned a priority score:

```
Priority = (populationScore × 5) + (damageLevel × 3) + (weatherSeverity × 2)
```

Where `populationScore = min(peopleAffected / 10000, 10)`

| Priority Range | Classification | Resource Quota |
|---------------|----------------|----------------|
| ≥ 200          | 🔴 CRITICAL    | 4 units        |
| ≥ 70           | 🟠 HIGH        | 3 units        |
| ≥ 40           | 🟡 ELEVATED    | 2 units        |
| < 40           | 🟢 MODERATE    | 1 unit         |

### 2. Resource-Disaster Suitability Matrix

A scoring matrix rates each resource type's effectiveness per disaster type (0.0 – 1.0):

| Resource       | Earthquake | Flood | Cyclone | Storm | Landslide | Heatwave | Drought |
|----------------|-----------|-------|---------|-------|-----------|----------|---------|
| Rescue Team    | 1.0       | 0.95  | 0.9     | 0.8   | 1.0       | 0.2      | 0.2     |
| Helicopter     | 0.95      | 1.0   | 0.8     | 0.7   | 0.9       | 0.1      | 0.1     |
| Medical Unit   | 0.9       | 0.6   | 0.7     | 0.6   | 0.7       | 1.0      | 0.5     |
| Ambulance      | 0.7       | 0.5   | 0.6     | 0.7   | 0.5       | 0.9      | 0.3     |
| Food Truck     | 0.4       | 0.6   | 0.5     | 0.5   | 0.3       | 0.7      | 1.0     |

### 3. Composite Allocation Score

Each candidate resource is scored for a zone using:

```
Score = (suitability × 0.4) + (proximityScore × 0.4) + (crewBonus × 0.2)
```

- **Proximity** is calculated using the **Haversine formula** and normalized (closer = higher)
- **Crew bonus** rewards larger crew sizes for severe disasters
- Resources are greedily assigned highest-score-first, zones processed by priority descending

### 4. ETA Calculation

```
ETA (hours) = Haversine Distance (km) / Resource Speed (km/h)
```

Resource speeds range from 35 km/h (Medical Units) to 220 km/h (Helicopters).

---

## 📡 API Reference

### Zones

| Method | Endpoint                        | Description                   |
|--------|--------------------------------|-------------------------------|
| GET    | `/api/zones`                   | List all disaster zones       |
| POST   | `/api/zones`                   | Create a new zone             |
| POST   | `/api/zones/calculate-priority`| Recalculate all zone priorities |

### Resources

| Method | Endpoint                 | Description                            |
|--------|-------------------------|----------------------------------------|
| GET    | `/api/resources`        | List all resources with zone population |
| POST   | `/api/resources/allocate`| Run smart allocation engine           |
| POST   | `/api/resources/reset`  | Reset all resources to standby         |

### Shelters

| Method | Endpoint          | Description            |
|--------|------------------|------------------------|
| GET    | `/api/shelters`   | List all shelters      |

### Emergency Requests

| Method | Endpoint          | Description                   |
|--------|------------------|-------------------------------|
| GET    | `/api/requests`   | List all emergency requests   |
| POST   | `/api/requests`   | Submit a new SOS request      |

### Stats (Admin)

| Method | Endpoint      | Description                          |
|--------|--------------|--------------------------------------|
| GET    | `/api/stats`  | Aggregated dashboard statistics      |

---

## 📦 Available Scripts

| Command          | Description                                           |
|------------------|-------------------------------------------------------|
| `npm start`      | Start the server in production mode                    |
| `npm run dev`    | Start with nodemon (auto-restart on file changes)      |
| `npm run seed`   | Seed the database with realistic disaster data         |

---

## 🎨 UI Design

The frontend uses a custom-built dark theme design system featuring:

- **Glassmorphism** — Frosted glass panels with `backdrop-filter: blur()`
- **Animated counters** — Stats animate with eased cubic transitions
- **Pulsing rings** — Critical zones emit animated pulses on the map
- **Toast notifications** — Slide-in success/error/info toasts
- **Staggered rendering** — Zones and resources appear sequentially for dramatic effect
- **Live clock** — Real-time IST clock in the sidebar header
- **Responsive layout** — Sidebar + map split-view architecture

---

## 🗺️ Pre-Seeded Disaster Scenarios

| Zone                           | Disaster Type | People Affected | Damage | Priority |
|--------------------------------|--------------|-----------------|--------|----------|
| Delhi NCR — Earthquake 6.2M   | Earthquake   | 78,000          | 10/10  | CRITICAL |
| Mumbai — Severe Flooding       | Flood        | 45,000          | 9/10   | HIGH     |
| Chennai — Cyclone Michaung     | Cyclone      | 32,000          | 8/10   | HIGH     |
| Hyderabad — Urban Flooding     | Flood        | 22,000          | 6/10   | HIGH     |
| Kolkata — Severe Thunderstorm  | Storm        | 18,000          | 7/10   | HIGH     |
| Bangalore — Flash Floods       | Landslide    | 12,000          | 5/10   | ELEVATED |
| Ahmedabad — Extreme Heatwave   | Heatwave     | 8,500           | 3/10   | ELEVATED |
| Jaipur — Drought & Water Crisis| Drought      | 6,200           | 4/10   | MODERATE |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Ideas for Contribution

- 🌤️ Real-time weather API integration (OpenWeatherMap)
- 📱 Mobile-responsive layout improvements
- 🔔 WebSocket-based real-time notifications
- 📈 Historical analytics and reporting charts
- 🗃️ Migration to MongoDB/PostgreSQL for production use
- 🧪 Unit and integration test suite
- 🌍 Multi-country support with additional disaster scenarios

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ for disaster preparedness and emergency response coordination
</p>
