
function extractResumeDetails(resumeText) {
  const text = resumeText.replace(/\r/g, "");

  // Extract email
  const emailMatch = text.match(
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
  );

  // Extract phone number
  const phoneMatch = text.match(
    /(?:\+91[\s-]?)?[6-9]\d{9}\b/
  );

  // Extract candidate name (initial heuristic)
  const lines = text
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);

  const name = lines.find(line =>
    /^[A-Za-z]+(?:[ .'-][A-Za-z]+){1,4}$/.test(line) &&
    line.length <= 60
  ) || null;

  // Extract skills using keyword matching
  const skillKeywords = [
    "JavaScript", "Python", "Java", "C", "C++",
    "React", "Node.js", "Express.js", "HTML", "CSS",
    "SQL", "SQLite", "MongoDB", "MySQL",
    "Machine Learning", "Deep Learning",
    "Data Analysis", "Pandas", "NumPy",
    "Scikit-learn", "Flask", "Git",
    "Communication", "Teamwork",
    "Problem Solving", "Leadership"
  ];

  const skills = skillKeywords.filter(skill =>
    new RegExp(
      skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    ).test(text)
  );

  // Extract education-related lines
  const educationLines = lines.filter(line =>
    /\b(B\.?Sc|B\.?Tech|B\.?Com|B\.?A|M\.?Sc|M\.?Tech|M\.?Com|MBA|MCA|degree|bachelor|master|university|college|education)\b/i.test(line)
  );

  // Extract experience-related lines
  const experienceLines = lines.filter(line =>
    /\b(experience|internship|worked|developer|analyst|engineer|years? of experience)\b/i.test(line)
  );

  return {
    name,
    email: emailMatch ? emailMatch[0] : null,
    phone: phoneMatch ? phoneMatch[0] : null,
    skills,
    education: educationLines.join("\n") || null,
    experience: experienceLines.join("\n") || null
  };
}

module.exports = extractResumeDetails;
