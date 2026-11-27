
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../db");
const extractResumeDetails = require("../utils/resumeParser");
const { PDFParse } = require("pdf-parse");

const router = express.Router();

// Verify recruiter login
const verifyToken = require("../middleware/authMiddleware");

// Configure PDF storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadFolder = path.join(__dirname, "../uploads");

    if (!fs.existsSync(uploadFolder)) {
      fs.mkdirSync(uploadFolder, { recursive: true });
    }

    cb(null, uploadFolder);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1E9) + ".pdf";

    cb(null, uniqueName);
  }
});

// Accept PDF files only
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" &&
      path.extname(file.originalname).toLowerCase() === ".pdf";

    if (isPdf) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF resumes are allowed."));
    }
  }
});


// Upload candidate resume and extract PDF text
router.post(
  "/upload",
  verifyToken,
  upload.single("resume"),
  async (req, res) => {
    let parser;

    try {
      const { job_id } = req.body;

      if (!req.file) {
        return res.status(400).json({
          message: "Please upload a PDF resume."
        });
      }

      if (job_id) {
        const job = db.prepare(
          "SELECT id FROM jobs WHERE id = ? AND recruiter_id = ?"
        ).get(job_id, req.recruiterId);

        if (!job) {
          fs.unlinkSync(req.file.path);
          return res.status(404).json({
            message: "Job not found."
          });
        }
      }

      // Read and extract PDF text
      parser = new PDFParse({
        data: fs.readFileSync(req.file.path)
      });

      const pdfData = await parser.getText();
      const resumeText = pdfData.text || "";
      // Extract candidate information from resume text
      const candidateDetails = extractResumeDetails(resumeText);

      if (!resumeText.trim()) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({
          message: "No readable text found in this PDF."
        });
      }

      // Save candidate and extracted resume text
      
const result = db.prepare(`
  INSERT INTO candidates (
    recruiter_id,
    job_id,
    name,
    email,
    phone,
    skills,
    education,
    experience,
    resume_filename,
    resume_path,
    resume_text
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`).run(
  req.recruiterId,
  job_id || null,
  candidateDetails.name,
  candidateDetails.email,
  candidateDetails.phone,
  JSON.stringify(candidateDetails.skills),
  candidateDetails.education,
  candidateDetails.experience,
  req.file.originalname,
  req.file.filename,
  resumeText
);


      res.status(201).json({
        message: "Resume uploaded and text extracted successfully!",
        candidateId: result.lastInsertRowid,
        extractedCharacters: resumeText.length
      });

    } catch (error) {
      console.error("Resume upload error:", error);

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        message: "Unable to process resume."
      });

    } finally {
      if (parser) {
        await parser.destroy();
      }
    }
  }
);


// Get recruiter's candidates

router.get("/", verifyToken, (req, res) => {
  try {
    const candidates = db.prepare(`
      SELECT
        candidates.*,
        jobs.title AS job_title,
        analyses.match_score,
        analyses.matched_skills,
        analyses.missing_skills,
        analyses.experience_assessment,
        analyses.improvement_areas,
        analyses.recommendation,
        analyses.created_at AS analysis_created_at

      FROM candidates

      LEFT JOIN jobs
        ON candidates.job_id = jobs.id

      LEFT JOIN candidate_analyses AS analyses
        ON analyses.id = (
          SELECT id
          FROM candidate_analyses
          WHERE candidate_id = candidates.id
            AND recruiter_id = candidates.recruiter_id
          ORDER BY created_at DESC, id DESC
          LIMIT 1
        )

      WHERE candidates.recruiter_id = ?

      ORDER BY candidates.uploaded_at DESC
    `).all(req.recruiterId);

    res.json({ candidates });

  } catch (error) {
    console.error("Fetch candidates error:", error);

    res.status(500).json({
      message: "Unable to fetch candidates."
    });
  }
});


// Assign a job to an existing candidate
router.put("/:id/assign-job", verifyToken, (req, res) => {
  try {
    const candidateId = Number(req.params.id);
    const jobId = Number(req.body.job_id);

    if (
      !Number.isInteger(candidateId) ||
      candidateId <= 0 ||
      !Number.isInteger(jobId) ||
      jobId <= 0
    ) {
      return res.status(400).json({
        message: "Valid candidate ID and job ID are required."
      });
    }

    const candidate = db.prepare(`
      SELECT id FROM candidates
      WHERE id = ? AND recruiter_id = ?
    `).get(candidateId, req.recruiterId);

    if (!candidate) {
      return res.status(404).json({
        message: "Candidate not found."
      });
    }

    const job = db.prepare(`
      SELECT id FROM jobs
      WHERE id = ? AND recruiter_id = ?
    `).get(jobId, req.recruiterId);

    if (!job) {
      return res.status(404).json({
        message: "Job not found."
      });
    }

    db.prepare(`
      UPDATE candidates
      SET job_id = ?
      WHERE id = ? AND recruiter_id = ?
    `).run(jobId, candidateId, req.recruiterId);

    res.json({
      message: "Job assigned successfully!"
    });

  } catch (error) {
    console.error("Job assignment error:", error);

    res.status(500).json({
      message: "Unable to assign job."
    });
  }
});

// Update candidate status
router.put("/:id/status", verifyToken, (req, res) => {
  try {
    const candidateId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
      "Under Review",
      "Shortlisted",
      "Rejected"
    ];

    if (!Number.isInteger(candidateId) || candidateId <= 0) {
      return res.status(400).json({
        message: "Valid candidate ID is required."
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid candidate status."
      });
    }

    const candidate = db.prepare(`
      SELECT id FROM candidates
      WHERE id = ? AND recruiter_id = ?
    `).get(candidateId, req.recruiterId);

    if (!candidate) {
      return res.status(404).json({
        message: "Candidate not found."
      });
    }

    db.prepare(`
      UPDATE candidates
      SET status = ?
      WHERE id = ? AND recruiter_id = ?
    `).run(status, candidateId, req.recruiterId);

    res.json({
      message: "Candidate status updated successfully!",
      candidateId,
      status
    });

  } catch (error) {
    console.error("Candidate status update error:", error);

    res.status(500).json({
      message: "Unable to update candidate status."
    });
  }
});


module.exports = router;
