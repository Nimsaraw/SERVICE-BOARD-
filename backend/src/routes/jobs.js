const express = require("express");
const mongoose = require("mongoose");
const { z } = require("zod");
const JobRequest = require("../models/JobRequest");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(5000),
  category: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
  contactName: z.string().max(200).optional(),
  contactEmail: z.string().email().optional(),
});

const patchSchema = z.object({
  status: z.enum(["Open", "In Progress", "Closed"]),
});

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// PUBLIC: anyone can browse jobs
// GET /api/jobs?category=&status=&q=
router.get("/", async (req, res, next) => {
  try {
    const { category, status, q } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }
    const jobs = await JobRequest.find(filter).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    next(err);
  }
});

// PUBLIC: anyone can view a single job
router.get("/:id", async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: "Not found" });
    const job = await JobRequest.findById(req.params.id);
    if (!job) return res.status(404).json({ error: "Not found" });
    res.json(job);
  } catch (err) {
    next(err);
  }
});

// PROTECTED: must be logged in to post
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    }
    const job = await JobRequest.create({ ...parsed.data, createdBy: req.user.id });
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
});

// PROTECTED: any logged-in user may update job status (tradespeople workflow)
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: "Not found" });
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    }
    const job = await JobRequest.findByIdAndUpdate(
      req.params.id,
      { status: parsed.data.status },
      { new: true, runValidators: true }
    );
    if (!job) return res.status(404).json({ error: "Not found" });
    res.json(job);
  } catch (err) {
    next(err);
  }
});

// PROTECTED + OWNERSHIP: only the creator can delete
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: "Not found" });
    const job = await JobRequest.findById(req.params.id);
    if (!job) return res.status(404).json({ error: "Not found" });
    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    await job.deleteOne();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
