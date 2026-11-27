const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/jobs", require("./routes/jobsRoutes"));
// Candidate management routes
app.use("/api/candidates", require("./routes/candidateRoutes"));
app.use("/api/analysis", require("./routes/analysisRoutes"));

app.get("/", (req, res) => {
  res.json({
    message: "HireSense AI Backend is running!",
    database: "Connected"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});