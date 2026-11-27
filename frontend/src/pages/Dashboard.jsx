
import { useEffect, useState } from "react";
import "../App.css";
import AddJob from "../components/AddJob";
import ResumeUpload from "../components/ResumeUpload";

function Dashboard({ recruiter, onLogout }) {
  const [activeSection, setActiveSection] = useState("dashboard");

  const [showAddJob, setShowAddJob] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [showResumeUpload, setShowResumeUpload] = useState(false);

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [assigningJob, setAssigningJob] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState("");

  const [analyzingCandidate, setAnalyzingCandidate] = useState(false);
  const [analysisMessage, setAnalysisMessage] = useState("");
  const [analysisResults, setAnalysisResults] = useState({});
  const [totalAnalyses, setTotalAnalyses] = useState(0);

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobError, setJobError] = useState("");

  const [candidatesList, setCandidatesList] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [candidateError, setCandidateError] = useState("");

  // Candidate search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [jobFilter, setJobFilter] = useState("all");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [analysisFilter, setAnalysisFilter] = useState("all");

  // Sidebar navigation
  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "candidates", label: "Candidates", icon: "♙" },
    { id: "jobs", label: "Job Openings", icon: "▤" },
    { id: "analysis", label: "AI Analysis", icon: "✧" },
    { id: "shortlisted", label: "Shortlisted", icon: "☆" }
  ];

  const sectionTitles = {
    dashboard: "Dashboard",
    candidates: "Candidates",
    jobs: "Job Openings",
    analysis: "AI Analysis",
    shortlisted: "Shortlisted Candidates"
  };

  const handleNavigation = (section) => {
    setActiveSection(section);

    // Clear old search filters when changing sections
    setSearchTerm("");
    setJobFilter("all");
    setScoreFilter("all");
    setAnalysisFilter("all");
  };

  // Fetch jobs
  const fetchJobs = async () => {
    setLoadingJobs(true);
    setJobError("");

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/jobs", {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch jobs");
      }

      setJobs(data.jobs || []);
    } catch (error) {
      setJobError(error.message);
    } finally {
      setLoadingJobs(false);
    }
  };

  // Fetch candidates and restore saved analysis
  const fetchCandidates = async () => {
    setLoadingCandidates(true);
    setCandidateError("");

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/candidates",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch candidates");
      }

      const fetchedCandidates = data.candidates || [];
      const savedAnalyses = {};

      const parseSavedList = (value) => {
        if (Array.isArray(value)) return value;
        if (!value) return [];

        try {
          const parsed =
            typeof value === "string" ? JSON.parse(value) : value;

          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      };

      fetchedCandidates.forEach(candidate => {
        if (
          candidate.match_score !== null &&
          candidate.match_score !== undefined
        ) {
          savedAnalyses[candidate.id] = {
            match_score: candidate.match_score,
            matched_skills: parseSavedList(candidate.matched_skills),
            missing_skills: parseSavedList(candidate.missing_skills),
            experience_assessment:
              candidate.experience_assessment || "",
            improvement_areas:
              parseSavedList(candidate.improvement_areas),
            recommendation: candidate.recommendation || ""
          };
        }
      });

      setCandidatesList(fetchedCandidates);
      setAnalysisResults(savedAnalyses);
    } catch (error) {
      setCandidateError(error.message);
    } finally {
      setLoadingCandidates(false);
    }
  };

  // Fetch total saved AI analyses
  const fetchAnalysisStats = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/analysis/stats",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch analysis statistics."
        );
      }

      setTotalAnalyses(
        data.totalAnalyses ?? data.totalAnalysis ?? 0
      );
    } catch (error) {
      console.error("Analysis statistics error:", error);
    }
  };

  // Delete job
  const handleDeleteJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/jobs/${jobId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete job");
      }

      alert("Job deleted successfully!");

      await fetchJobs();
      await fetchCandidates();
    } catch (error) {
      alert(error.message);
    }
  };

  // Assign job to candidate
  const handleAssignJob = async () => {
    if (!selectedCandidate || !selectedJobId) {
      setAssignmentMessage("Please select a job first.");
      return;
    }

    setAssigningJob(true);
    setAssignmentMessage("");

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/candidates/${selectedCandidate.id}/assign-job`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            job_id: Number(selectedJobId)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to assign job.");
      }

      const assignedJob = jobs.find(
        job => Number(job.id) === Number(selectedJobId)
      );

      setSelectedCandidate(prev => ({
        ...prev,
        job_id: Number(selectedJobId),
        job_title: assignedJob?.title || "Assigned",
        match_score: null
      }));

      // Clear previous analysis after changing the assigned job
      setAnalysisResults(prev => {
        const updated = { ...prev };
        delete updated[selectedCandidate.id];
        return updated;
      });

      setCandidatesList(prev =>
        prev.map(candidate =>
          Number(candidate.id) === Number(selectedCandidate.id)
            ? {
                ...candidate,
                job_id: Number(selectedJobId),
                job_title: assignedJob?.title || "Assigned",
                match_score: null
              }
            : candidate
        )
      );

      setAnalysisMessage("");
      setAssignmentMessage("Job assigned successfully!");
    } catch (error) {
      setAssignmentMessage(error.message);
    } finally {
      setAssigningJob(false);
    }
  };

  // Update candidate status
  const handleUpdateStatus = async (candidateId, newStatus) => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/candidates/${candidateId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update candidate status."
        );
      }

      setCandidatesList(prev =>
        prev.map(candidate =>
          Number(candidate.id) === Number(candidateId)
            ? { ...candidate, status: newStatus }
            : candidate
        )
      );

      setSelectedCandidate(prev =>
        prev && Number(prev.id) === Number(candidateId)
          ? { ...prev, status: newStatus }
          : prev
      );
    } catch (error) {
      alert(error.message);
      fetchCandidates();
    }
  };

  // Analyze candidate resume using Gemini
  const handleAnalyzeCandidate = async () => {
    if (!selectedCandidate) return;

    if (!selectedCandidate.job_id) {
      setAnalysisMessage(
        "Please assign a job before analyzing this resume."
      );
      return;
    }

    setAnalyzingCandidate(true);
    setAnalysisMessage("");

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/analysis/${selectedCandidate.id}/analyze`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to analyze resume."
        );
      }

      if (!data.analysis) {
        throw new Error("No analysis results were returned.");
      }

      const result = data.analysis;

      setAnalysisResults(prev => ({
        ...prev,
        [selectedCandidate.id]: result
      }));

      setSelectedCandidate(prev => ({
        ...prev,
        match_score: result.match_score
      }));

      setCandidatesList(prev =>
        prev.map(candidate =>
          Number(candidate.id) === Number(selectedCandidate.id)
            ? {
                ...candidate,
                match_score: result.match_score
              }
            : candidate
        )
      );

      setAnalysisMessage(
        data.message || "Resume analysis completed successfully!"
      );

      await fetchAnalysisStats();
    } catch (error) {
      console.error("Resume analysis error:", error);
      setAnalysisMessage(error.message);
    } finally {
      setAnalyzingCandidate(false);
    }
  };

  // Convert saved skills into a readable list
  const getCandidateSkills = (skills) => {
    if (!skills) return [];

    try {
      const parsedSkills =
        typeof skills === "string"
          ? JSON.parse(skills)
          : skills;

      return Array.isArray(parsedSkills) ? parsedSkills : [];
    } catch {
      return [];
    }
  };

  // Open candidate details
  const openCandidateDetails = (candidate) => {
    setSelectedCandidate(candidate);
    setSelectedJobId(
      candidate.job_id ? String(candidate.job_id) : ""
    );
    setAssignmentMessage("");
    setAnalysisMessage("");
  };

  // Initial data loading
  useEffect(() => {
    fetchJobs();
    fetchCandidates();
    fetchAnalysisStats();
  }, []);

  // Candidate filtering
  const filteredCandidates = candidatesList.filter(candidate => {
    const search = searchTerm.toLowerCase().trim();

    const candidateSkills =
      getCandidateSkills(candidate.skills).join(" ");

    const searchableText = [
      candidate.name,
      candidate.candidate_name,
      candidate.full_name,
      candidate.resume_filename,
      candidate.email,
      candidate.job_title,
      candidateSkills
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(search);

    const matchesJob =
      jobFilter === "all" ||
      Number(candidate.job_id) === Number(jobFilter);

    const analysis = analysisResults[candidate.id];

    const score =
      analysis?.match_score ?? candidate.match_score;

    const hasAnalysis =
      score !== null && score !== undefined;

    let matchesScore = true;

    if (scoreFilter === "0-40") {
      matchesScore =
        hasAnalysis && score >= 0 && score <= 40;
    } else if (scoreFilter === "41-70") {
      matchesScore =
        hasAnalysis && score >= 41 && score <= 70;
    } else if (scoreFilter === "71-100") {
      matchesScore =
        hasAnalysis && score >= 71 && score <= 100;
    }

    const matchesAnalysis =
      analysisFilter === "all" ||
      (analysisFilter === "analyzed" && hasAnalysis) ||
      (analysisFilter === "not-analyzed" && !hasAnalysis);

    const matchesSection =
      activeSection === "shortlisted"
        ? candidate.status === "Shortlisted"
        : activeSection === "analysis"
          ? hasAnalysis
          : true;

    return (
      matchesSearch &&
      matchesJob &&
      matchesScore &&
      matchesAnalysis &&
      matchesSection
    );
  });

  // Reset all candidate filters
  const resetFilters = () => {
    setSearchTerm("");
    setJobFilter("all");
    setScoreFilter("all");
    setAnalysisFilter("all");
  };

  const shortlistedCount = candidatesList.filter(
    candidate => candidate.status === "Shortlisted"
  ).length;

  const analyzedCount = candidatesList.filter(candidate => {
    const score =
      analysisResults[candidate.id]?.match_score ??
      candidate.match_score;

    return score !== null && score !== undefined;
  }).length;

  const showCandidatePanel = [
    "dashboard",
    "candidates",
    "analysis",
    "shortlisted"
  ].includes(activeSection);

  const showJobPanel = [
    "dashboard",
    "jobs"
  ].includes(activeSection);

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">H</div>
          <h2>
            HireSense <span>AI</span>
          </h2>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <nav className="sidebar-nav">
          {navigationItems.map(item => (
            <button
              key={item.id}
              type="button"
              className={
                activeSection === item.id
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => handleNavigation(item.id)}
              style={{
                width: "100%",
                border: "none",
                background:
                  activeSection === item.id
                    ? undefined
                    : "transparent",
                textAlign: "left",
                cursor: "pointer",
                font: "inherit"
              }}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="top-avatar">
              {recruiter?.name?.charAt(0).toUpperCase() || "R"}
            </div>

            <div>
              <strong>{recruiter?.name || "Recruiter"}</strong>
              <p>Recruiter Account</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Top Navigation */}
        <header className="topbar">
          <div>
            <h1>{sectionTitles[activeSection]}</h1>
          </div>

          <div className="top-actions">
            <div className="top-avatar">
              {recruiter?.name?.charAt(0).toUpperCase() || "R"}
            </div>

            <span>{recruiter?.name || "Recruiter"}</span>

            <button
              onClick={onLogout}
              className="logout-button"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Dashboard Welcome */}
        {activeSection === "dashboard" && (
          <>
            <section className="welcome">
              <div>
                <p className="eyebrow">RECRUITER WORKSPACE</p>

                <h2>
                  Welcome back, {recruiter?.name || "Recruiter"}! 👋
                </h2>

                <p>
                  Here's what's happening with your recruitment process today.
                </p>
              </div>

              <div className="welcome-actions">
                <button
                  className="primary-button"
                  onClick={() => setShowResumeUpload(true)}
                >
                  + Upload Resume
                </button>

                <button
                  className="primary-button"
                  onClick={() => {
                    setEditingJob(null);
                    setShowAddJob(true);
                  }}
                >
                  + Add New Job
                </button>
              </div>
            </section>

            {/* Statistics */}
            <section className="stats-grid">
              <div className="stat-card">
                <p>Total Candidates</p>
                <h2>{candidatesList.length}</h2>
                <span>Uploaded candidates</span>
              </div>

              <div className="stat-card">
                <p>Active Jobs</p>
                <h2>{jobs.length}</h2>
                <span>Live database records</span>
              </div>

              <div className="stat-card">
                <p>Shortlisted</p>
                <h2>{shortlistedCount}</h2>
                <span>
                  {shortlistedCount === 1
                    ? "1 candidate shortlisted"
                    : `${shortlistedCount} candidates shortlisted`}
                </span>
              </div>

              <div className="stat-card">
                <p>AI Analyses</p>
                <h2>{totalAnalyses}</h2>
                <span>Saved analyses</span>
              </div>
            </section>
          </>
        )}

        {/* Section Introduction */}
        {activeSection !== "dashboard" && (
          <section className="welcome">
            <div>
              <p className="eyebrow">RECRUITER WORKSPACE</p>

              <h2>{sectionTitles[activeSection]}</h2>

              <p>
                {activeSection === "candidates" &&
                  "View, search and manage all uploaded candidate resumes."}

                {activeSection === "jobs" &&
                  "Create, edit and manage your recruitment job openings."}

                {activeSection === "analysis" &&
                  `Review candidates with completed AI resume analysis. ${analyzedCount} analyzed.`}

                {activeSection === "shortlisted" &&
                  `Manage your shortlisted candidates. ${shortlistedCount} shortlisted.`}
              </p>
            </div>

            <div className="welcome-actions">
              {(activeSection === "candidates" ||
                activeSection === "dashboard") && (
                <button
                  className="primary-button"
                  onClick={() => setShowResumeUpload(true)}
                >
                  + Upload Resume
                </button>
              )}

              {activeSection === "jobs" && (
                <button
                  className="primary-button"
                  onClick={() => {
                    setEditingJob(null);
                    setShowAddJob(true);
                  }}
                >
                  + Add New Job
                </button>
              )}
            </div>
          </section>
        )}

        {/* Main Sections */}
        <section className="dashboard-content">

          {/* Candidate Section */}
          {showCandidatePanel && (
            <div className="dashboard-panel">
              <div className="panel-header">
                <div>
                  <h3>
                    {activeSection === "dashboard"
                      ? "Recent Candidates"
                      : activeSection === "analysis"
                        ? "Analyzed Candidates"
                        : activeSection === "shortlisted"
                          ? "Shortlisted Candidates"
                          : "All Candidates"}
                  </h3>

                  <p>
                    {activeSection === "shortlisted"
                      ? "Candidates selected for the next hiring stage"
                      : activeSection === "analysis"
                        ? "Candidates with saved AI analysis results"
                        : "Search and filter candidate records"}
                  </p>
                </div>

                <span className="text-button">
                  {filteredCandidates.length} / {candidatesList.length}
                </span>
              </div>

              {/* Search */}
              <div style={{ margin: "15px 0" }}>
                <input
                  type="text"
                  placeholder="Search by name, email, skills or job title..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 15px",
                    border: "1px solid #dfe3eb",
                    borderRadius: "8px",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              {/* Filters */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "12px",
                  marginBottom: "18px"
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      fontSize: "13px"
                    }}
                  >
                    Filter by Job
                  </label>

                  <select
                    value={jobFilter}
                    onChange={e => setJobFilter(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #dfe3eb",
                      borderRadius: "8px"
                    }}
                  >
                    <option value="all">All Jobs</option>

                    {jobs.map(job => (
                      <option key={job.id} value={job.id}>
                        {job.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      fontSize: "13px"
                    }}
                  >
                    Filter by Match Score
                  </label>

                  <select
                    value={scoreFilter}
                    onChange={e => setScoreFilter(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #dfe3eb",
                      borderRadius: "8px"
                    }}
                  >
                    <option value="all">All Scores</option>
                    <option value="0-40">0 - 40</option>
                    <option value="41-70">41 - 70</option>
                    <option value="71-100">71 - 100</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      fontSize: "13px"
                    }}
                  >
                    Analysis Status
                  </label>

                  <select
                    value={analysisFilter}
                    onChange={e => setAnalysisFilter(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #dfe3eb",
                      borderRadius: "8px"
                    }}
                  >
                    <option value="all">All Candidates</option>
                    <option value="analyzed">Analyzed</option>
                    <option value="not-analyzed">Not Analyzed</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: "15px" }}>
                <button
                  type="button"
                  className="text-button"
                  onClick={resetFilters}
                >
                  Reset Search & Filters
                </button>
              </div>

              {/* Candidate Table */}
              <div className="table-wrapper">
                <table className="candidate-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Position</th>
                      <th>Match Score</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loadingCandidates ? (
                      <tr>
                        <td colSpan="5">Loading candidates...</td>
                      </tr>
                    ) : candidateError ? (
                      <tr>
                        <td colSpan="5">{candidateError}</td>
                      </tr>
                    ) : filteredCandidates.length === 0 ? (
                      <tr>
                        <td colSpan="5">
                          {activeSection === "shortlisted"
                            ? "No shortlisted candidates found."
                            : activeSection === "analysis"
                              ? "No analyzed candidates found."
                              : "No candidates match your search or filters."}
                        </td>
                      </tr>
                    ) : (
                      filteredCandidates.map(candidate => {
                        const score =
                          analysisResults[candidate.id]?.match_score ??
                          candidate.match_score;

                        const hasAnalysis =
                          score !== null && score !== undefined;

                        return (
                          <tr key={candidate.id}>
                            <td>
                              <div className="candidate-info">
                                <div className="candidate-avatar">
                                  {(candidate.name ||
                                    candidate.resume_filename ||
                                    "C")
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                <strong>
                                  {candidate.name ||
                                    candidate.resume_filename}
                                </strong>
                              </div>
                            </td>

                            <td>
                              {candidate.job_title || "Not assigned"}
                            </td>

                            <td>
                              <span className="status-badge">
                                {hasAnalysis
                                  ? `${score}/100`
                                  : "Not analyzed"}
                              </span>
                            </td>

                            <td>
                              <select
                                value={
                                  candidate.status || "Under Review"
                                }
                                onChange={e =>
                                  handleUpdateStatus(
                                    candidate.id,
                                    e.target.value
                                  )
                                }
                                className="status-badge"
                              >
                                <option value="Under Review">
                                  Under Review
                                </option>
                                <option value="Shortlisted">
                                  Shortlisted
                                </option>
                                <option value="Rejected">
                                  Rejected
                                </option>
                              </select>
                            </td>

                            <td>
                              <button
                                className="candidate-view-button"
                                onClick={() =>
                                  openCandidateDetails(candidate)
                                }
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Job Management Section */}
          {showJobPanel && (
            <div className="dashboard-panel">
              <div className="panel-header">
                <div>
                  <h3>Active Job Openings</h3>
                  <p>Your saved job records</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => {
                    setEditingJob(null);
                    setShowAddJob(true);
                  }}
                >
                  + Add Job
                </button>
              </div>

              {loadingJobs ? (
                <p>Loading jobs...</p>
              ) : jobError ? (
                <p className="addjob-error">{jobError}</p>
              ) : jobs.length === 0 ? (
                <div className="job-list">
                  <p>No jobs added yet.</p>
                  <p>
                    Create your first job opening to get started.
                  </p>
                </div>
              ) : (
                <div className="job-list">
                  {jobs.map(job => (
                    <div className="job-item" key={job.id}>
                      <div className="job-details">
                        <h4>{job.title}</h4>

                        <p>
                          {job.company || "Company not specified"}
                        </p>

                        <p>
                          {job.department || "General"}
                        </p>

                        <p>
                          {job.location || "Location not specified"}
                        </p>

                        <span>
                          {job.employment_type || "Not specified"}
                        </span>
                      </div>

                      <div className="job-actions">
                        <button
                          className="job-edit-button"
                          onClick={() => {
                            setEditingJob(job);
                            setShowAddJob(true);
                          }}
                        >
                          Edit
                        </button>

                        <button
                          className="job-delete-button"
                          onClick={() =>
                            handleDeleteJob(job.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </section>

        <p className="dashboard-footer">
          HireSense AI · Intelligent Recruitment Platform
        </p>
      </main>

      {/* Candidate Details Popup */}
      {selectedCandidate && (
        <div className="candidate-modal-overlay">
          <div className="candidate-details-modal">

            <div className="candidate-modal-header">
              <div>
                <p className="eyebrow">CANDIDATE PROFILE</p>

                <h2>
                  {selectedCandidate.name || "Candidate Details"}
                </h2>
              </div>

              <button
                className="candidate-modal-close"
                onClick={() => setSelectedCandidate(null)}
              >
                ×
              </button>
            </div>

            <div className="candidate-detail-content">

              <div className="candidate-detail-item">
                <strong>Email</strong>
                <p>
                  {selectedCandidate.email || "Not extracted"}
                </p>
              </div>

              <div className="candidate-detail-item">
                <strong>Phone</strong>
                <p>
                  {selectedCandidate.phone || "Not extracted"}
                </p>
              </div>

              {/* Job Assignment */}
              <div className="candidate-detail-item full-width">
                <strong>Applied Position</strong>

                <select
                  value={selectedJobId}
                  onChange={e => {
                    setSelectedJobId(e.target.value);
                    setAssignmentMessage("");
                  }}
                  disabled={jobs.length === 0}
                >
                  <option value="">Select a job</option>

                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                      {job.company ? ` - ${job.company}` : ""}
                    </option>
                  ))}
                </select>

                <button
                  className="primary-button"
                  onClick={handleAssignJob}
                  disabled={assigningJob || !selectedJobId}
                >
                  {assigningJob ? "Assigning..." : "Assign Job"}
                </button>

                {assignmentMessage && (
                  <p>{assignmentMessage}</p>
                )}

                {jobs.length === 0 && (
                  <p>
                    Please create a job before assigning a candidate.
                  </p>
                )}
              </div>

              <div className="candidate-detail-item">
                <strong>Uploaded Resume</strong>
                <p>
                  {selectedCandidate.resume_filename || "Not available"}
                </p>
              </div>

              <div className="candidate-detail-item full-width">
                <strong>Skills</strong>

                <div className="candidate-skills-list">
                  {getCandidateSkills(selectedCandidate.skills).length > 0 ? (
                    getCandidateSkills(selectedCandidate.skills).map(
                      (skill, index) => (
                        <span key={index}>{skill}</span>
                      )
                    )
                  ) : (
                    <p>No skills extracted.</p>
                  )}
                </div>
              </div>

              <div className="candidate-detail-item full-width">
                <strong>Education</strong>
                <p className="candidate-detail-text">
                  {selectedCandidate.education ||
                    "No education details extracted."}
                </p>
              </div>

              <div className="candidate-detail-item full-width">
                <strong>Experience</strong>
                <p className="candidate-detail-text">
                  {selectedCandidate.experience ||
                    "No experience details extracted."}
                </p>
              </div>

              {/* AI Resume Analysis */}
              <div className="candidate-detail-item full-width">
                <strong>AI Resume Analysis</strong>

                <p>
                  Compare this candidate's resume with the selected job
                  description using Gemini AI.
                </p>

                <button
                  className="primary-button"
                  onClick={handleAnalyzeCandidate}
                  disabled={
                    analyzingCandidate ||
                    !selectedCandidate.job_id ||
                    Number(selectedJobId) !==
                      Number(selectedCandidate.job_id)
                  }
                >
                  {analyzingCandidate
                    ? "Analyzing Resume..."
                    : "✧ Analyze Resume"}
                </button>

                {selectedJobId &&
                  Number(selectedJobId) !==
                    Number(selectedCandidate.job_id) && (
                    <p>
                      Please click Assign Job before analyzing
                      against a different job.
                    </p>
                  )}

                {analysisMessage && (
                  <p
                    style={{
                      marginTop: "10px",
                      color: analysisMessage
                        .toLowerCase()
                        .includes("success")
                        ? "green"
                        : "inherit"
                    }}
                  >
                    {analysisMessage}
                  </p>
                )}

                {analysisResults[selectedCandidate.id] && (
                  <div
                    className="analysis-results"
                    style={{
                      marginTop: "20px",
                      padding: "16px",
                      border: "1px solid #e2e5ee",
                      borderRadius: "10px"
                    }}
                  >
                    <h3>Analysis Results</h3>

                    <div style={{ marginBottom: "16px" }}>
                      <strong>Match Score</strong>
                      <h2>
                        {analysisResults[selectedCandidate.id].match_score}/100
                      </h2>
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <strong>Matched Skills</strong>

                      {analysisResults[selectedCandidate.id]
                        .matched_skills?.length > 0 ? (
                        <ul>
                          {analysisResults[selectedCandidate.id]
                            .matched_skills.map((skill, index) => (
                              <li key={index}>{skill}</li>
                            ))}
                        </ul>
                      ) : (
                        <p>No matched skills identified.</p>
                      )}
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <strong>Missing Skills</strong>

                      {analysisResults[selectedCandidate.id]
                        .missing_skills?.length > 0 ? (
                        <ul>
                          {analysisResults[selectedCandidate.id]
                            .missing_skills.map((skill, index) => (
                              <li key={index}>{skill}</li>
                            ))}
                        </ul>
                      ) : (
                        <p>No missing skills identified.</p>
                      )}
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <strong>Experience Assessment</strong>
                      <p>
                        {analysisResults[selectedCandidate.id]
                          .experience_assessment}
                      </p>
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <strong>Improvement Areas</strong>

                      {analysisResults[selectedCandidate.id]
                        .improvement_areas?.length > 0 ? (
                        <ul>
                          {analysisResults[selectedCandidate.id]
                            .improvement_areas.map((area, index) => (
                              <li key={index}>{area}</li>
                            ))}
                        </ul>
                      ) : (
                        <p>No improvement areas identified.</p>
                      )}
                    </div>

                    <div>
                      <strong>Hiring Recommendation</strong>
                      <p>
                        {analysisResults[selectedCandidate.id]
                          .recommendation}
                      </p>
                    </div>

                    <p style={{ marginTop: "16px", fontSize: "12px" }}>
                      AI-generated guidance only. Review the original
                      resume and make hiring decisions using human judgment.
                    </p>
                  </div>
                )}
              </div>

            </div>

            <div className="candidate-modal-footer">
              <button
                className="candidate-close-button"
                onClick={() => setSelectedCandidate(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Add / Edit Job Popup */}
      {showAddJob && (
        <AddJob
          job={editingJob}
          onClose={() => {
            setShowAddJob(false);
            setEditingJob(null);
          }}
          onJobAdded={fetchJobs}
        />
      )}

      {/* Resume Upload Popup */}
      {showResumeUpload && (
        <ResumeUpload
          onClose={() => setShowResumeUpload(false)}
          onUploadSuccess={fetchCandidates}
        />
      )}

    </div>
  );
}

export default Dashboard;
