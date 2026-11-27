
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

// Verify recruiter login
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. Please log in."
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.recruiterId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

// Add a new job
router.post("/", verifyToken, (req, res) => {
  try {
    const {
      title,
      company,
      department,
      location,
      employment_type,
      experience,
      salary,
      description,
      required_skills
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Job title and description are required"
      });
    }

    const result = db.prepare(`
      INSERT INTO jobs (
        recruiter_id, title, company, department, location,
        employment_type, experience, salary,
        description, required_skills
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.recruiterId,
      title,
      company || "",
      department || "",
      location || "",
      employment_type || "",
      experience || "",
      salary || "",
      description,
      required_skills || ""
    );

    res.status(201).json({
      message: "Job created successfully",
      jobId: result.lastInsertRowid
    });
  } catch (error) {
    console.error("Add job error:", error);
    res.status(500).json({
      message: "Unable to create job"
    });
  }
});

// Get jobs belonging to the logged-in recruiter
router.get("/", verifyToken, (req, res) => {
  try {
    const jobs = db.prepare(`
      SELECT * FROM jobs
      WHERE recruiter_id = ?
      ORDER BY created_at DESC
    `).all(req.recruiterId);

    res.json({ jobs });
  } catch (error) {
    console.error("Get jobs error:", error);
    res.status(500).json({
      message: "Unable to fetch jobs"
    });
  }
});

// Update a job
router.put("/:id", verifyToken, (req, res) => {
  try {
    const {
      title,
      company,
      department,
      location,
      employment_type,
      experience,
      salary,
      description,
      required_skills
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Job title and description are required"
      });
    }

    const result = db.prepare(`
      UPDATE jobs
      SET title = ?, company = ?, department = ?, location = ?,
          employment_type = ?, experience = ?, salary = ?,
          description = ?, required_skills = ?
      WHERE id = ? AND recruiter_id = ?
    `).run(
      title,
      company || "",
      department || "",
      location || "",
      employment_type || "",
      experience || "",
      salary || "",
      description,
      required_skills || "",
      req.params.id,
      req.recruiterId
    );

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    res.json({
      message: "Job updated successfully"
    });
  } catch (error) {
    console.error("Update job error:", error);
    res.status(500).json({
      message: "Unable to update job"
    });
  }
});

// Delete a job
router.delete("/:id", verifyToken, (req, res) => {
  try {
    const result = db.prepare(`
      DELETE FROM jobs
      WHERE id = ? AND recruiter_id = ?
    `).run(req.params.id, req.recruiterId);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    res.json({
      message: "Job deleted successfully"
    });
  } catch (error) {
    console.error("Delete job error:", error);
    res.status(500).json({
      message: "Unable to delete job"
    });
  }
});

module.exports = router;
