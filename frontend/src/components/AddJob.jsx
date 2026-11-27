
import { useState } from "react";
import "./AddJob.css";

function AddJob({ onClose, onJobAdded, job }) {
  const [formData, setFormData] = useState({
    title: job?.title || "",
    company: job?.company || "",
    department: job?.department || "",
    location: job?.location || "",
    employment_type: job?.employment_type || "",
    experience: job?.experience || "",
    salary: job?.salary || "",
    description: job?.description || "",
    required_skills: job?.required_skills || ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = sessionStorage.getItem("token");
      const isEditing = Boolean(job);

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/jobs/${job.id}`
          : "http://localhost:5000/api/jobs",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save job");
      }

      alert(
        isEditing
          ? "Job updated successfully!"
          : "Job created successfully!"
      );

      onJobAdded();
      onClose();
    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="addjob-overlay">
      <div className="addjob-modal">
        <div className="addjob-header">
          <div>
            <span>JOB MANAGEMENT</span>
            <h2>{job ? "Edit Job" : "Create New Job"}</h2>
            <p>
              {job
                ? "Update the details of your job opening."
                : "Add a job opening to your recruitment workspace."}
            </p>
          </div>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="addjob-grid">
            <div className="addjob-field">
              <label>Job Title *</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Frontend Developer"
                required
              />
            </div>

            <div className="addjob-field">
              <label>Company Name</label>
              <input
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g. TCS"
              />
            </div>

            <div className="addjob-field">
              <label>Department</label>
              <input
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Engineering"
              />
            </div>

            <div className="addjob-field">
              <label>Location</label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Hyderabad"
              />
            </div>

            <div className="addjob-field">
              <label>Employment Type</label>
              <select
                name="employment_type"
                value={formData.employment_type}
                onChange={handleChange}
              >
                <option value="">Select type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div className="addjob-field">
              <label>Experience Required</label>
              <input
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                placeholder="e.g. 0–2 years"
              />
            </div>

            <div className="addjob-field">
              <label>Salary Range</label>
              <input
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                placeholder="e.g. ₹3–5 LPA"
              />
            </div>

            <div className="addjob-field full-width">
              <label>Required Skills</label>
              <input
                name="required_skills"
                value={formData.required_skills}
                onChange={handleChange}
                placeholder="React, JavaScript, HTML, CSS"
              />
            </div>

            <div className="addjob-field full-width">
              <label>Job Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the job responsibilities and requirements..."
                rows="5"
                required
              />
            </div>
          </div>

          {error && (
            <p className="addjob-error">{error}</p>
          )}

          <div className="addjob-actions">
            <button
              type="button"
              className="addjob-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="addjob-submit"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : job
                  ? "Save Changes →"
                  : "Create Job →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddJob;
