const mongoose = require('mongoose');

const emergencyRequestSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  requestType: { type: String, enum: ['Medical', 'Food', 'Rescue', 'Shelter', 'Other'], required: true },
  status: { type: String, enum: ['pending', 'in-progress', 'resolved'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('EmergencyRequest', emergencyRequestSchema);
