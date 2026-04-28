const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  type: { type: String, enum: ['Ambulance', 'Food Truck', 'Rescue Team'], required: true },
  name: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  available: { type: Boolean, default: true },
  assignedZone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Resource', resourceSchema);
