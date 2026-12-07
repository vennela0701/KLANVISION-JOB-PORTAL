import { Router } from "express";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js"
import { protect } from "../middleware/auth.js";
import mongoose from "mongoose";

const router = Router();

// Admin authorization
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access only",
    });
  }
  next();
}

// Get dashboard statistics
router.get("/stats", protect, adminOnly, async (req, res) => {
  try {
    const [candidates, companies, jobs, applications] =
      await Promise.all([
        User.countDocuments({ role: "candidate" }),
        User.countDocuments({ role: "company" }),
        Job.countDocuments(),
        // Application count added in next backend integration
        Application.countDocuments(),
      ]);

    res.json({ candidates, companies, jobs, applications });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch statistics" });
  }
});

// Get all candidates
router.get("/candidates", protect, adminOnly, async (req, res) => {
  try {
    const candidates = await User.find({ role: "candidate" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch candidates" });
  }
});

// Get all companies
router.get("/companies", protect, adminOnly, async (req, res) => {
  try {
    const companies = await User.find({ role: "company" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch companies" });
  }
});

// Get all jobs
router.get("/jobs", protect, adminOnly, async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("company", "name companyName email")
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch jobs" });
  }
});


// Delete candidate
router.delete(
  "/candidates/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      // Validate candidate ID
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          message: "Invalid candidate ID",
        });
      }

      // Find candidate
      const candidate = await User.findOne({
        _id: req.params.id,
        role: "candidate",
      });

      if (!candidate) {
        return res.status(404).json({
          message: "Candidate not found",
        });
      }

      // Delete candidate's applications
      await Application.deleteMany({
        candidate: candidate._id,
      });

      // Delete candidate account
      await candidate.deleteOne();

      res.json({
        message: "Candidate deleted successfully",
      });

    } catch (error) {
      console.error("Delete candidate error:", error);

      res.status(500).json({
        message: "Failed to delete candidate",
      });
    }
  }
);
// Delete company
router.delete(
  "/companies/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      // Validate company ID
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          message: "Invalid company ID",
        });
      }

      // Find company
      const company = await User.findOne({
        _id: req.params.id,
        role: "company",
      });

      if (!company) {
        return res.status(404).json({
          message: "Company not found",
        });
      }

      // Find all jobs posted by this company
      const companyJobs = await Job.find({
        company: company._id,
      }).select("_id");

      const jobIds = companyJobs.map((job) => job._id);

      // Delete applications related to company jobs
      await Application.deleteMany({
        job: { $in: jobIds },
      });

      // Delete company's job postings
      await Job.deleteMany({
        company: company._id,
      });

      // Delete company account
      await company.deleteOne();

      res.json({
        message: "Company and related records deleted successfully",
      });

    } catch (error) {
      console.error("Delete company error:", error);

      res.status(500).json({
        message: "Failed to delete company",
      });
    }
  }
);
// Delete job
router.delete("/jobs/:id", protect, adminOnly, async (req, res) => {
  try {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    await Application.deleteMany({
      job: job._id,
    });

    await job.deleteOne();

    res.json({ message: "Job deleted successfully" });

  } catch (error) {
  console.error("Admin delete job error:", error);

  res.status(500).json({
    message: error.message || "Failed to delete job",
  });
}
});

export default router;