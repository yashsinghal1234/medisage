/**
 * Clinical Surveillance Reminders Router — /api/reminders
 * -------------------------------------------------------------
 * JWT-protected CRUD for user-owned clinical follow-up reminders.
 */

const express = require('express');
const mongoose = require('mongoose');
const { body, param } = require('express-validator');

const authMiddleware = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const Reminder = require('../models/Reminder');
const auditTrail = require('../services/auditTrail');

const router = express.Router();
const MONGO_ID_RE = /^[0-9a-fA-F]{24}$/;
const useMongo = (req) => mongoose.connection.readyState === 1 && MONGO_ID_RE.test(String(req.userId || ''));

const auditRecord = (params) => {
  auditTrail.record(params).catch(() => {});
};

// 1. List reminders for current user
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    if (!useMongo(req)) return res.json([]);
    const reminders = await Reminder.find({ userId: req.userId }).sort({ dueDate: 1, createdAt: -1 }).lean();
    res.json(reminders);
  } catch (err) {
    next(err);
  }
});

// 2. Create reminder
router.post(
  '/',
  authMiddleware,
  validate([
    body('title').trim().isLength({ min: 2, max: 160 }).withMessage('Reminder title (2–160 characters) is required'),
    body('dueDate').isString().isLength({ min: 4, max: 40 }).withMessage('Due date is required'),
    body('category').optional().trim().isLength({ max: 80 }),
    body('facility').optional().trim().isLength({ max: 120 }),
    body('physician').optional().trim().isLength({ max: 120 }),
    body('urgency').optional().isIn(['high', 'medium', 'low']),
    body('clinicalRationale').optional().trim().isLength({ max: 500 }),
  ]),
  async (req, res, next) => {
    try {
      if (!useMongo(req)) {
        return res.status(503).json({ error: 'Database unavailable to save reminder.' });
      }
      const { title, category, facility, physician, dueDate, daysRemaining, urgency, clinicalRationale } = req.body;
      const computedDays = Number.isFinite(daysRemaining)
        ? daysRemaining
        : Math.max(0, Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24)));

      const reminder = await Reminder.create({
        userId: req.userId,
        title,
        category: category || 'Lab Recheck',
        facility: facility || 'Primary Clinical Center',
        physician: physician || 'Attending Physician',
        dueDate,
        daysRemaining: computedDays,
        urgency: urgency || (computedDays < 45 ? 'high' : computedDays < 100 ? 'medium' : 'low'),
        status: 'pending',
        clinicalRationale: clinicalRationale || 'Recommended surveillance interval.',
      });

      auditRecord({ action: 'reminder_created', resourceType: 'reminder', resourceId: reminder._id, req, userId: req.userId });
      res.status(201).json(reminder);
    } catch (err) {
      next(err);
    }
  }
);

// 3. Update status or fields
router.patch(
  '/:id',
  authMiddleware,
  validate([
    param('id').isMongoId().withMessage('Invalid reminder id'),
    body('status').optional().isIn(['pending', 'booked', 'completed']),
    body('title').optional().trim().isLength({ min: 2, max: 160 }),
    body('dueDate').optional().isString(),
    body('clinicalRationale').optional().trim().isLength({ max: 500 }),
  ]),
  async (req, res, next) => {
    try {
      if (!useMongo(req)) {
        return res.status(503).json({ error: 'Database unavailable.' });
      }
      const allowed = ['status', 'title', 'category', 'facility', 'physician', 'dueDate', 'clinicalRationale'];
      const patch = {};
      allowed.forEach((k) => {
        if (req.body[k] !== undefined) patch[k] = req.body[k];
      });
      const updated = await Reminder.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        patch,
        { new: true, runValidators: true }
      ).lean();
      if (!updated) return res.status(404).json({ error: 'Reminder not found' });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

// 4. Delete reminder
router.delete(
  '/:id',
  authMiddleware,
  validate([param('id').isMongoId().withMessage('Invalid reminder id')]),
  async (req, res, next) => {
    try {
      if (!useMongo(req)) {
        return res.status(503).json({ error: 'Database unavailable.' });
      }
      const deleted = await Reminder.findOneAndDelete({ _id: req.params.id, userId: req.userId }).lean();
      if (!deleted) return res.status(404).json({ error: 'Reminder not found' });
      auditRecord({ action: 'reminder_deleted', resourceType: 'reminder', resourceId: deleted._id, req, userId: req.userId });
      res.json({ message: 'Reminder deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
