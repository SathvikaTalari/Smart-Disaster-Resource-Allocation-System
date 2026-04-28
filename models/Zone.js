const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  name: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  peopleAffected: { type: Number, required: true },
  damageLevel: { type: Number, min: 1, max: 10, required: true },
  weatherSeverity: { type: Number, min: 1, max: 10, required: true },
  priority: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' }
}, { timestamps: true });

// Calculate priority before saving
zoneSchema.pre('save', function (next) {
  this.priority = (this.peopleAffected * 0.5) + (this.damageLevel * 0.3) + (this.weatherSeverity * 0.2);
  next();
});

module.exports = mongoose.model('Zone', zoneSchema);
