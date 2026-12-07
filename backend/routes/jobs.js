import express from "express";
import Job from "../models/Job.js";
import {protect} from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find({ status: "Open" })
      .populate("company", "name companyName")
      .sort({ createdAt: -1 });

    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch jobs" });
  }
});
// Get jobs posted by the logged-in company
router.get("/mine", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Only companies can view their jobs",
      });
    }

    const jobs = await Job.find({
      company: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(jobs);
  } catch (error) {
    console.error("Fetch Company Jobs Error:", error);
    res.status(500).json({
      message: "Failed to fetch company jobs",
    });
  }
});
// Update a company's own job
router.put("/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({ message: "Company access only" });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      company: req.user.id,
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const { title, description, requiredSkills, salary, location } = req.body;

    job.title = title ?? job.title;
    job.description = description ?? job.description;
    job.requiredSkills = requiredSkills ?? job.requiredSkills;
    job.salary = salary ?? job.salary;
    job.location = location ?? job.location;

    await job.save();

    res.json({ message: "Job updated successfully", job });
  } catch (error) {
    res.status(500).json({ message: "Failed to update job" });
  }
});
// Close or reopen a company's own job
router.patch("/:id/status", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Company access only",
      });
    }

    const { status } = req.body;

    if (!["Open", "Closed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid job status",
      });
    }

    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, company: req.user.id },
      { status },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.json({
      message: "Job status updated successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update job status",
    });
  }
});
// Delete a company's own job
router.delete("/:id", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Company access only",
      });
    }

    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      company: req.user.id,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.json({
      message: "Job deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete job",
    });
  }
});
// Create a new job (Company only)
router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Only companies can post jobs",
      });
    }

    const { title, description, requiredSkills, salary, location } =
      req.body;

    if (!title || !description || !requiredSkills?.length || !location) {
      return res.status(400).json({
        message: "Please fill all required job details",
      });
    }

    const job = await Job.create({
      title,
      description,
      requiredSkills,
      salary,
      location,
      company: req.user.id,
    });

    res.status(201).json({
      message: "Job posted successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to post job" });
  }
});

export default router;