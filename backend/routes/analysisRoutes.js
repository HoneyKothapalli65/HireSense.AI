
const express = require("express");
const router = express.Router();

const db = require("../db");
const verifyToken = require("../middleware/authMiddleware");
const generateGeminiResponse = require("../utils/geminiService");

// Analyze a candidate against a job
router.post("/:candidateId/analyze", verifyToken, async (req, res) => {
  try {
    const candidateId = Number(req.params.candidateId);

    if (!Number.isInteger(candidateId) || candidateId <= 0) {
      return res.status(400).json({
        message: "Invalid candidate ID."
      });
    }

    const candidate = db.prepare(`
      SELECT * FROM candidates
      WHERE id = ? AND recruiter_id = ?
    `).get(candidateId, req.recruiterId);

    if (!candidate) {
      return res.status(404).json({
        message: "Candidate not found."
      });
    }

    if (!candidate.resume_text || !candidate.resume_text.trim()) {
      return res.status(400).json({
        message: "No readable resume text available."
      });
    }

    const job = db.prepare(`
      SELECT * FROM jobs
      WHERE id = ? AND recruiter_id = ?
    `).get(candidate.job_id, req.recruiterId);

    if (!job) {
      return res.status(400).json({
        message: "Please assign this candidate to a valid job before analysis."
      });
    }

    const prompt = `
You are an AI recruitment assistant.

Compare the candidate's resume with the job description.

JOB TITLE:
${job.title}

JOB DESCRIPTION:
${job.description}

REQUIRED SKILLS:
${job.required_skills || "Not specified"}

CANDIDATE RESUME:
${candidate.resume_text.slice(0, 12000)}

Return ONLY valid JSON using this exact structure:

{
  "match_score": 75,
  "matched_skills": ["Skill 1"],
  "missing_skills": ["Skill 2"],
  "experience_assessment": "Short assessment",
  "improvement_areas": ["Area 1", "Area 2"],
  "recommendation": "Short hiring recommendation"
}

Rules:
- Match score must be an integer from 0 to 100.
- Base the assessment only on the provided information.
- Do not invent qualifications or experience.
- Distinguish missing evidence from confirmed lack of a skill.
- Keep the recommendation concise.
- Return JSON only, without Markdown fences.
`;

    const aiResponse = await generateGeminiResponse(prompt);

    const cleanedResponse = aiResponse
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const analysis = JSON.parse(cleanedResponse);

    if (
      !Number.isInteger(analysis.match_score) ||
      analysis.match_score < 0 ||
      analysis.match_score > 100 ||
      !Array.isArray(analysis.matched_skills) ||
      !Array.isArray(analysis.missing_skills) ||
      !Array.isArray(analysis.improvement_areas) ||
      typeof analysis.experience_assessment !== "string" ||
      typeof analysis.recommendation !== "string"
    ) {
      throw new Error("AI returned an invalid analysis format.");
    }

    db.prepare(`
      INSERT INTO candidate_analyses (
        candidate_id,
        recruiter_id,
        job_id,
        match_score,
        matched_skills,
        missing_skills,
        experience_assessment,
        improvement_areas,
        recommendation
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      candidateId,
      req.recruiterId,
      job.id,
      analysis.match_score,
      JSON.stringify(analysis.matched_skills),
      JSON.stringify(analysis.missing_skills),
      analysis.experience_assessment,
      JSON.stringify(analysis.improvement_areas),
      analysis.recommendation
    );

    res.json({
      message: "Resume analysis completed successfully!",
      analysis
    });

  } catch (error) {
    console.error("AI analysis error:", error);

    res.status(500).json({
      message: "Unable to analyze resume. Please try again."
    });
  }
});
// Get total number of analyzed candidates
router.get("/stats", verifyToken, (req, res) => {
  try {
    const result = db.prepare(`
      SELECT COUNT(DISTINCT candidate_id) AS total
      FROM candidate_analyses
      WHERE recruiter_id = ?
    `).get(req.recruiterId);

    res.json({
      totalAnalyses: result.total
    });

  } catch (error) {
    console.error("Analysis stats error:", error);

    res.status(500).json({
      message: "Unable to fetch analysis statistics."
    });
  }
});

module.exports = router;
