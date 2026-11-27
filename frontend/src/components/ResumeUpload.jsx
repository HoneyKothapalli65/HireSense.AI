
import { useEffect, useState } from "react";
import "./ResumeUpload.css";

function ResumeUpload({ onClose, onUploadSuccess }) {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/jobs",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load jobs");
        }

        setJobs(data.jobs || []);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchJobs();
  }, []);

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    setError("");
    setMessage("");
    setResume(null);

    if (!file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setResume(file);
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!resume) {
      setError("Please select a resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("resume", resume);

      if (selectedJob) {
        formData.append("job_id", selectedJob);
      }

      const token = sessionStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/candidates/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Resume upload failed");
      }

      setMessage(
        `${data.message} Extracted ${data.extractedCharacters} characters.`
      );

      setResume(null);
      setSelectedJob("");

      event.target.reset();

      if (onUploadSuccess) {
        onUploadSuccess();
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-modal-overlay">
      <div className="resume-modal">

        <div className="resume-modal-header">
          <div>
            <p className="resume-eyebrow">CANDIDATE MANAGEMENT</p>
            <h2>Upload Resume</h2>
            <p>Upload a candidate's PDF resume.</p>
          </div>

          <button
            type="button"
            className="resume-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleUpload}>

          <label>Apply for Job</label>

          <select
            value={selectedJob}
            onChange={(event) => setSelectedJob(event.target.value)}
          >
            <option value="">Select a job (optional)</option>

            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>

          <label>Candidate Resume</label>

          <div className="resume-drop-area">
            <div className="resume-upload-icon">📄</div>

            <h3>
              {resume ? resume.name : "Choose a PDF resume"}
            </h3>

            <p>PDF format only · Maximum file size 5 MB</p>

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
            />
          </div>

          {error && (
            <p className="resume-error">{error}</p>
          )}

          {message && (
            <p className="resume-success">{message}</p>
          )}

          <div className="resume-form-actions">

            <button
              type="button"
              className="resume-cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="resume-submit-button"
              disabled={loading || !resume}
            >
              {loading ? "Uploading..." : "Upload Resume"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default ResumeUpload;
