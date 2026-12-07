import express from "express";
import path from "path";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import upload from "../middleware/upload.js";
import { protect } from "../middleware/auth.js";


const router = express.Router();
// Get candidate's applications
router.get("/mine", protect, async (req, res) => {
  try {
    if (req.user.role !== "candidate") {
      return res.status(403).json({
        message: "Only candidates can view applications",
      });
    }

    const applications = await Application.find({
      candidate: req.user.id,
    })
      .populate({
        path: "job",
        populate: {
          path: "company",
          select: "name companyName",
        },
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error("Fetch Applications Error:", error);
    res.status(500).json({
      message: "Failed to fetch applications",
    });
  }
});
// Get applications for company's jobs
router.get("/company", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Only companies can view applicants",
      });
    }

    const companyJobs = await Job.find({
      company: req.user.id,
    }).select("_id");

    const jobIds = companyJobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .populate("candidate", "name email")
      .populate("job", "title location")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error("Company Applications Error:", error);
    res.status(500).json({
      message: "Failed to fetch applicants",
    });
  }
});
// Update application status
router.patch("/:applicationId/status", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Only companies can update application status",
      });
    }

    const { status } = req.body;
    const allowedStatuses = [
      "Shortlisted",
      "Interview",
      "Selected",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status",
      });
    }

    const application = await Application.findById(
      req.params.applicationId
    ).populate("job");

    if (!application || !application.job) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.job.company.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You cannot update this application",
      });
    }

    application.status = status;
    await application.save();

    res.json({
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update Status Error:", error);
    res.status(500).json({
      message: "Failed to update application status",
    });
  }
});
// View or download candidate resume
router.get("/:applicationId/resume", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Only companies can access resumes",
      });
    }

    const application = await Application.findById(
      req.params.applicationId
    ).populate("job");

    if (!application || !application.job || !application.resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    if (application.job.company.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const filePath = path.resolve(
        process.cwd(),
      "uploads",
      path.basename(application.resume)
    );

    res.download(filePath);
  } catch (error) {
    console.error("Resume Download Error:", error);
    res.status(500).json({
      message: "Failed to download resume",
    });
  }
});

// Apply for a job
router.post("/:jobId", protect, async (req, res) => {
  try {
    if (req.user.role !== "candidate") {
      return res.status(403).json({
        message: "Only candidates can apply for jobs",
      });
    }

    const job = await Job.findById(req.params.jobId);

    if (!job || job.status !== "Open") {
      return res.status(404).json({
        message: "Job not found or closed",
      });
    }

    // Check duplicate application first
    const existingApplication = await Application.findOne({
      job: job._id,
      candidate: req.user.id,
    });

    if (existingApplication) {
      return res.status(409).json({
        message: "You have already applied for this job",
      });
    }

    // Upload resume only after duplicate check
    upload.single("resume")(req, res, async (uploadError) => {
      if (uploadError) {
        return res.status(400).json({
          message: uploadError.message || "Resume upload failed",
        });
      }

      try {
        const application = await Application.create({
          job: job._id,
          candidate: req.user.id,
          resume: req.file ? req.file.filename : "",
        });

        return res.status(201).json({
          message: "Application submitted successfully",
          application,
        });
      } catch (error) {
        console.error("Application Error:", error);

        return res.status(500).json({
          message: "Failed to submit application",
        });
      }
    });

  } catch (error) {
    console.error("Application Error:", error);

    res.status(500).json({
      message: "Failed to submit application",
    });
  }
});

export default router;