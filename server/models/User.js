const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  dateOfBirth: {
    type: Date,
  },
  bloodGroup: {
    type: String,
    default: 'O+ Positive',
  },
  allergies: [{
    type: String,
  }],
  chronicConditions: [{
    type: String,
  }],
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
  },
  role: {
    type: String,
    enum: ['patient', 'admin'],
    default: 'patient',
  },
  onboarded: {
    type: Boolean,
    default: false,
  },
  avatar: {
    type: String,
  },
  googleId: {
    type: String,
  },
  appleId: {
    type: String,
  },
  authProvider: {
    type: String,
    default: 'local',
  },
  tokenVersion: {
    type: Number,
    default: 0,
  },
  failedLoginAttempts: {
    type: Number,
    default: 0,
  },
  lockUntil: {
    type: Date,
    default: null,
  },
  lockCount: {
    type: Number,
    default: 0,
  },
  lastFailedLoginAt: {
    type: Date,
    default: null,
  },
  lastLoginAt: {
    type: Date,
    default: null,
  },
  resetPasswordToken: {
    type: String,
    default: null,
  },
  resetPasswordExpires: {
    type: Date,
    default: null,
  },
  passkeyChallenge: {
    type: String,
    default: null,
  },
  passkeys: [{
    credentialID: { type: String, required: true },
    publicKey: { type: String, required: true }, // base64url encoded Uint8Array
    counter: { type: Number, default: 0 },
    deviceType: { type: String, default: 'singleDevice' },
    backedUp: { type: Boolean, default: false },
    transports: [{ type: String }],
    name: { type: String, default: 'Passkey' },
    createdAt: { type: Date, default: Date.now },
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
