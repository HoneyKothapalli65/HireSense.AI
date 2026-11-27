
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

// Recruiter Registration
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const existingUser = db.prepare(
      "SELECT id FROM recruiters WHERE email = ?"
    ).get(email.trim().toLowerCase());

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = db.prepare(`
      INSERT INTO recruiters (name, email, password)
      VALUES (?, ?, ?)
    `).run(
      name.trim(),
      email.trim().toLowerCase(),
      hashedPassword
    );

    res.status(201).json({
      message: "Recruiter registered successfully",
      recruiterId: result.lastInsertRowid
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: "Registration failed"
    });
  }
});

// Recruiter Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const recruiter = db.prepare(
      "SELECT * FROM recruiters WHERE email = ?"
    ).get(email.trim().toLowerCase());

    if (!recruiter) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      recruiter.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: recruiter.id,
        email: recruiter.email
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      recruiter: {
        id: recruiter.id,
        name: recruiter.name,
        email: recruiter.email
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: "Login failed"
    });
  }
});

module.exports = router;
