import { useState,useEffect } from "react";
import axios from "axios";
import "./style.css";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("kv_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});


const categories = [
  ["💻", "Development", "120+ Jobs"],
  ["🎨", "Design", "80+ Jobs"],
  ["📊", "Data & Analytics", "95+ Jobs"],
  ["📱", "IT & Software", "150+ Jobs"],
];

export default function App() {
    const[jobs,setJobs]=useState([]);
    const[companyJobs,setCompanyJobs]=useState([]);
    const [companyProfile, setCompanyProfile] = useState(null);
    const [adminData, setAdminData] = useState({
  stats: null,
  candidates: [],
  companies: [],
  jobs: [],
});
const [editingCompanyProfile, setEditingCompanyProfile] = useState(false);
    const[editingJob,setEditingJob]=useState(null);
    const [myApplications, setMyApplications] = useState([]);
    const [companyApplications, setCompanyApplications] = useState([]);
    const [resumeFile, setResumeFile] = useState(null);
    const [jobForm, setJobForm] = useState({
  title: "",
  description: "",
  requiredSkills: "",
  salary: "",
  location: "",
});
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("kv_user") || "null")
  );
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("register");
  const [auth, setAuth] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate",
  });
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  useEffect(() => {
  async function fetchJobs() {
    try {
      const response = await api.get("/jobs");
      setJobs(response.data);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    }
  }

  fetchJobs();
}, []);
useEffect(() => {
  async function fetchMyApplications() {
    if (!user || user.role !== "candidate") return;

    try {
      const response = await api.get("/applications/mine");
      setMyApplications(response.data);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    }
  }

  fetchMyApplications();
}, [user]);
async function fetchCompanyJobs() {
  if (!user || user.role !== "company") return;

  try {
    const response = await api.get("/jobs/mine");
    setCompanyJobs(response.data);
  } catch (error) {
    console.error("Failed to fetch company jobs:", error);
  }
}
async function fetchCompanyProfile() {
  if (!user || user.role !== "company") return;

  try {
    const response = await api.get("/auth/company-profile");
    setCompanyProfile(response.data);
  } catch (error) {
    console.error("Failed to fetch company profile:", error);
  }
}async function fetchAdminData() {
  if (!user || user.role !== "admin") return;

  try {
    const [stats, candidates, companies, jobs] = await Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/candidates"),
      api.get("/admin/companies"),
      api.get("/admin/jobs"),
    ]);

    setAdminData({
      stats: stats.data,
      candidates: candidates.data,
      companies: companies.data,
      jobs: jobs.data,
    });
  } catch (error) {
    console.error("Failed to fetch admin data:", error);
    setMessage("Unable to load admin dashboard.");
  }
}
async function handleDeleteCandidate(candidateId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this candidate?"
  );

  if (!confirmed) return;

  try {
    await api.delete(`/admin/candidates/${candidateId}`);

    setAdminData((prev) => ({
      ...prev,
      candidates: prev.candidates.filter(
        (candidate) => candidate._id !== candidateId
      ),
      stats: {
        ...prev.stats,
        candidates: Math.max(0, prev.stats.candidates - 1),
      },
    }));

    setMessage("Candidate deleted successfully!");
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Failed to delete candidate."
    );
  }
}
async function handleDeleteCompany(companyId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this company?"
  );

  if (!confirmed) return;

  try {
    await api.delete(`/admin/companies/${companyId}`);

    setAdminData((prev) => ({
      ...prev,
      companies: prev.companies.filter(
        (company) => company._id !== companyId
      ),
      stats: {
        ...prev.stats,
        companies: Math.max(0, prev.stats.companies - 1),
      },
    }));

    setMessage("Company deleted successfully!");
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Failed to delete company."
    );
  }
}
async function handleAdminDeleteJob(jobId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this job?"
  );

  if (!confirmed) return;

  try {
    await api.delete(`/admin/jobs/${jobId}`);

    setAdminData((prev) => ({
      ...prev,
      jobs: prev.jobs.filter((job) => job._id !== jobId),
      stats: {
        ...prev.stats,
        jobs: Math.max(0, prev.stats.jobs - 1),
      },
    }));

    setMessage("Job deleted successfully!");
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Failed to delete job."
    );
  }
}
async function updateCompanyProfile(e) {
  e.preventDefault();

  try {
    const response = await api.put(
      "/auth/company-profile",
      companyProfile
    );

    setCompanyProfile(response.data.profile);
    setEditingCompanyProfile(false);
    setMessage("Company profile updated successfully!");
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Profile update failed."
    );
  }
}
useEffect(()=>{
    fetchCompanyJobs();
    fetchCompanyProfile();
    fetchAdminData();
},[user]);
useEffect(() => {
  async function fetchCompanyApplications() {
    if (!user || user.role !== "company") return;

    try {
      const response = await api.get("/applications/company");
      setCompanyApplications(response.data);
    } catch (error) {
      console.error("Failed to fetch company applications:", error);
    }
  }

  fetchCompanyApplications();
}, [user]);
async function postJob(e) {
  e.preventDefault();

  try {
    const response = await api.post("/jobs", {
      ...jobForm,
      requiredSkills: jobForm.requiredSkills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    });

    setJobs((prev) => [response.data.job, ...prev]);

    setJobForm({
      title: "",
      description: "",
      requiredSkills: "",
      salary: "",
      location: "",
    });

    setMessage("Job posted successfully!");
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Failed to post job."
    );
  }
}

  async function account(e) {
    e.preventDefault();
    setMessage("Please wait...");

    try {
      const response = await api.post(
        `/auth/${authMode}`,
        auth
      );

      localStorage.setItem("kv_token", response.data.token);
      localStorage.setItem(
        "kv_user",
        JSON.stringify(response.data.user)
      );

      setUser(response.data.user);
      setShowAuth(false);
      setMessage("Welcome to JobNexa!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to sign in. Check your details."
      );
    }
  }

  function logout() {
    localStorage.removeItem("kv_token");
    localStorage.removeItem("kv_user");
    setUser(null);
    setMessage("You have logged out.");
  }

 const filteredJobs = jobs.filter((job) => {
  const companyName =
    job.company?.companyName || job.company?.name || "";

  const skills = job.requiredSkills?.join(" ") || "";

  const matchesSearch =
    `${job.title} ${companyName} ${skills}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesLocation = (job.location || "")
    .toLowerCase()
    .includes(location.toLowerCase());

  const matchesCategory =
    selectedCategory === "All" ||
    job.requiredSkills?.some((skill) =>
      skill.toLowerCase().includes(selectedCategory.toLowerCase())
    );

  return matchesSearch && matchesLocation && matchesCategory;
});
const [selectedJob,setSelectedJob] = useState(null);
const [jobDetails,setJobDetails]=useState(null);
async function submitApplication(e) {
  e.preventDefault();

  if (!resumeFile) {
    setMessage("Please select your PDF resume.");
    return;
  }

  const formData = new FormData();
  formData.append("resume", resumeFile);

  try {
    const response = await api.post(
      `/applications/${selectedJob._id}`,
      formData
    );

    setMessage(response.data.message);
    setSelectedJob(null);
    setResumeFile(null);

    const updated = await api.get("/applications/mine");
    setMyApplications(updated.data);
  } catch (error) {
    setMessage(
      error.response?.data?.message || "Application failed."
    );
  }
}
async function handleJobStatus(job) {
  const newStatus = job.status === "Open" ? "Closed" : "Open";

  try {
    await api.patch(`/jobs/${job._id}/status`, {
      status: newStatus,
    });

    setCompanyJobs((prev) =>
      prev.map((item) =>
        item._id === job._id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setMessage(`Job ${newStatus.toLowerCase()} successfully`);
  } catch (error) {
    setMessage("Failed to update job status");
  }
}
async function handleDeleteJob(jobId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this job?"
  );

  if (!confirmed) return;

  try {
    await api.delete(`/jobs/${jobId}`);

    setCompanyJobs((prev) =>
      prev.filter((job) => job._id !== jobId)
    );

    setJobs((prev) =>
      prev.filter((job) => job._id !== jobId)
    );

    setMessage("Job deleted successfully");
  } catch (error) {
    setMessage("Failed to delete job");
  }
}
async function handleEditJob(e) {
  e.preventDefault();

  try {
    const response = await api.put(
      `/jobs/${editingJob._id}`,
      editingJob
    );

    setCompanyJobs((prev) =>
      prev.map((job) =>
        job._id === editingJob._id
          ? response.data.job
          : job
      )
    );

    setJobs((prev) =>
      prev.map((job) =>
        job._id === editingJob._id
          ? response.data.job
          : job
      )
    );

    setEditingJob(null);
    setMessage("Job updated successfully");
  } catch (error) {
    setMessage("Failed to update job");
  }
}
  return (
    <main className="jobnexa">
      <nav className="navbar">
        <a href="#" className="brand">
          <span className="brand-icon">J</span>
          Job<span>Nexa</span>
        </a>

        <div className="nav-links">
          <a href="#jobs">Find Jobs</a>
          <a href="#categories">Categories</a>
          <a href="#companies">Companies</a>
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="welcome-user">
                Hi, {user.name}
              </span>
              <button className="login-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => {
                  setAuthMode("login");
                  setShowAuth(true);
                }}
              >
                Login
              </button>
              <button
                className="primary-btn"
                onClick={() => {
                  setAuthMode("register");
                  setShowAuth(true);
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>
     {user?.role === "admin" && (
  <section className="section admin-dashboard">
    <div className="section-heading">
      <div>
        <span className="eyebrow">ADMINISTRATION</span>
        <h2>Admin Dashboard</h2>
        <p>Manage candidates, companies and job postings.</p>
      </div>
    </div>

    <div className="admin-stats-grid">
      <div className="admin-stat-card">
        <h3>{adminData.stats?.candidates ?? 0}</h3>
        <p>Total Candidates</p>
      </div>
      <div className="admin-stat-card">
        <h3>{adminData.stats?.companies ?? 0}</h3>
        <p>Total Companies</p>
      </div>
      <div className="admin-stat-card">
        <h3>{adminData.stats?.jobs ?? 0}</h3>
        <p>Total Jobs</p>
      </div>
      <div className="admin-stat-card">
  <h3>{adminData.stats?.applications ?? 0}</h3>
  <p>Total Applications</p>
</div>
    </div>

    <h2>Registered Candidates</h2>
   <div className="admin-list">
  {adminData.candidates.map((candidate) => (
    <div className="admin-list-card" key={candidate._id}>
      <strong>{candidate.name}</strong>
      <p>{candidate.email}</p>
      <small>{candidate.phone || "No phone number"}</small>

      <button
        className="admin-delete-btn"
        onClick={() => handleDeleteCandidate(candidate._id)}
      >
        Delete Candidate
      </button>
    </div>
  ))}
</div>

    <h2>Registered Companies</h2>
    <div className="admin-list">
  {adminData.companies.map((company) => (
    <div className="admin-list-card" key={company._id}>
      <strong>{company.companyName || company.name}</strong>
      <p>{company.email}</p>
      <small>{company.location}</small>

      <button
        className="admin-delete-btn"
        onClick={() => handleDeleteCompany(company._id)}
      >
        Delete Company
      </button>
    </div>
  ))}
</div>

    <h2>All Job Postings</h2>
   <div className="admin-list">
  {adminData.jobs.map((job) => (
    <div className="admin-list-card" key={job._id}>
      <strong>{job.title}</strong>
      <p>{job.company?.companyName || job.company?.name}</p>
      <small>{job.location} · {job.status}</small>

      <button
        className="admin-delete-btn"
        onClick={() => handleAdminDeleteJob(job._id)}
      >
        Delete Job
      </button>
    </div>
  ))}
</div>
  </section>
)}
      {user?.role === "company" && companyProfile && (
  <section className="section company-profile-section">
    <div className="section-heading">
      <div>
        <span className="eyebrow">COMPANY ACCOUNT</span>
        <h2>Company Profile</h2>
        <p>Manage your company information.</p>
      </div>
      <button
        className="primary-btn"
        onClick={() => setEditingCompanyProfile(true)}
      >
        Edit Profile
      </button>
    </div>

    <div className="company-profile-card">
      <h3>{companyProfile.companyName}</h3>
      <p><strong>Contact Person:</strong> {companyProfile.name}</p>
      <p><strong>Email:</strong> {companyProfile.email}</p>
      <p><strong>Location:</strong> {companyProfile.location}</p>
      <p><strong>Industry:</strong> {companyProfile.industry}</p>
    </div>
  </section>
)}
{editingCompanyProfile && (
  <div
    className="modal-overlay"
    onClick={() => setEditingCompanyProfile(false)}
  >
    <div
      className="auth-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => setEditingCompanyProfile(false)}
      >
        ×
      </button>

      <span className="eyebrow">COMPANY SETTINGS</span>
      <h2>Edit Company Profile</h2>

      <form onSubmit={updateCompanyProfile}>
        <input
          placeholder="Contact Person Name"
          required
          value={companyProfile.name || ""}
          onChange={(e) =>
            setCompanyProfile({
              ...companyProfile,
              name: e.target.value,
            })
          }
        />

        <input
          type="email"
          value={companyProfile.email || ""}
          disabled
        />

        <input
          placeholder="Company Name"
          required
          value={companyProfile.companyName || ""}
          onChange={(e) =>
            setCompanyProfile({
              ...companyProfile,
              companyName: e.target.value,
            })
          }
        />

        <input
          placeholder="Location"
          required
          value={companyProfile.location || ""}
          onChange={(e) =>
            setCompanyProfile({
              ...companyProfile,
              location: e.target.value,
            })
          }
        />

        <input
          placeholder="Industry"
          required
          value={companyProfile.industry || ""}
          onChange={(e) =>
            setCompanyProfile({
              ...companyProfile,
              industry: e.target.value,
            })
          }
        />

        <button className="primary-btn modal-submit" type="submit">
          Save Profile
        </button>
      </form>
    </div>
  </div>
)}
      {user?.role === "company" && (
  <section className="section">
    <h2>Post a New Job</h2>

    <form onSubmit={postJob} className="job-form">
      <input
        placeholder="Job Title"
        required
        value={jobForm.title}
        onChange={(e) =>
          setJobForm({ ...jobForm, title: e.target.value })
        }
      />

      <textarea
        placeholder="Job Description"
        required
        value={jobForm.description}
        onChange={(e) =>
          setJobForm({ ...jobForm, description: e.target.value })
        }
      />

      <input
        placeholder="Skills (comma separated)"
        required
        value={jobForm.requiredSkills}
        onChange={(e) =>
          setJobForm({ ...jobForm, requiredSkills: e.target.value })
        }
      />

      <input
        placeholder="Salary"
        value={jobForm.salary}
        onChange={(e) =>
          setJobForm({ ...jobForm, salary: e.target.value })
        }
      />

      <input
        placeholder="Job Location"
        required
        value={jobForm.location}
        onChange={(e) =>
          setJobForm({ ...jobForm, location: e.target.value })
        }
      />

      <button type="submit" className="primary-btn">
        Post Job
      </button>
    </form>
  </section>
)}
{user?.role === "company" && (
  <section className="section">
    <div className="section-heading">
      <div>
        <span className="eyebrow">COMPANY DASHBOARD</span>
        <h2>My Posted Jobs</h2>
        <p>Manage your job postings.</p>
      </div>
    </div>

    <div className="job-grid">
      {companyJobs.map((job) => (
        <article className="company-job-card" key={job._id}>
          <h3>{job.title}</h3>
          <p>{job.location}</p>
          <span className="job-type">{job.status}</span>
          <div className="job-actions">
  <button onClick={() => setEditingJob(job)}>
    Edit
  </button>

  <button onClick={() => handleJobStatus(job)}>
    {job.status === "Open" ? "Close Job" : "Reopen Job"}
  </button>

  <button onClick={() => handleDeleteJob(job._id)}>
    Delete
  </button>
</div>
        </article>
      ))}
    </div>
  </section>
)}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            ✦ YOUR NEXT CAREER STARTS HERE
          </span>

          <h1>
            Discover your
            <br />
            <span>dream career.</span>
          </h1>

          <p>
            Find opportunities that match your skills, passion
            and ambition. Your future starts with one search.
          </p>

          <div className="search-panel">
            <div className="search-field">
              <span>⌕</span>
              <input
                placeholder="Job title or keyword"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="search-field">
              <span>⌖</span>
              <input
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <button
              className="search-btn"
              onClick={() =>
                document.getElementById("jobs")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              Search Jobs
            </button>
          </div>

          <div className="hero-note">
            <span>✓</span> Explore opportunities across India
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card visual-main">
            <div className="visual-top">
              <span className="visual-dot"></span>
              Career opportunities
              <span className="visual-menu">•••</span>
            </div>
            <div className="visual-heading">
              Find the right
              <br />
              opportunity.
            </div>
            <div className="visual-line"></div>
            <div className="visual-stats">
              <div>
                <strong>2.5K+</strong>
                <small>Active jobs</small>
              </div>
              <div>
                <strong>800+</strong>
                <small>Companies</small>
              </div>
            </div>
          </div>
          <div className="floating-card">
            <span className="floating-check">✓</span>
            <div>
              <strong>New opportunities</strong>
              <small>Waiting for you</small>
            </div>
          </div>
          <div className="hero-circle"></div>
        </div>
      </section>

      <section className="stats-strip">
        <div>
          <strong>2,500+</strong>
          <span>Active Jobs</span>
        </div>
        <div>
          <strong>800+</strong>
          <span>Companies</span>
        </div>
        <div>
          <strong>10K+</strong>
          <span>Job Seekers</span>
        </div>
        <div>
          <strong>1,200+</strong>
          <span>Successful Hires</span>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE BY INTEREST</span>
            <h2>Popular job categories</h2>
            <p>Find the role that fits your talent.</p>
          </div>
        </div>

        <div className="category-grid">
          {categories.map(([icon, name, count]) => (
            <button
              className={`category-card ${
                selectedCategory === name ? "active-category" : ""
              }`}
              key={name}
              onClick={() =>
                setSelectedCategory(
                  selectedCategory === name ? "All" : name
                )
              }
            >
              <span className="category-icon">{icon}</span>
              <strong>{name}</strong>
              <small>{count}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="section jobs-section" id="jobs">
        <div className="section-heading jobs-heading">
          <div>
            <span className="eyebrow">FIND YOUR NEXT ROLE</span>
            <h2>Featured opportunities</h2>
            <p>Explore jobs selected for your next career move.</p>
          </div>
          <button
            className="text-btn"
            onClick={() => {
              setSearch("");
              setLocation("");
              setSelectedCategory("All");
            }}
          >
            Clear filters →
          </button>
        </div>

        <div className="job-grid">
          {filteredJobs.map((job) => (
            <article className="job-card" key={job._id}>
              <div className="job-card-top">
                <div
                  className="company-logo"
                  style={{ background: "#e9e5ff" }}
                >
                  {job.company?.companyName?.charAt(0) || job.company?.name?.charAt(0) || "C"}
                </div>
                <span className="job-type">{job.status || "Open"}</span>
              </div>

              <h3>{job.title}</h3>
              <p className="company-name">{job.company?.companyName || job.company?.name || "Company"}</p>

              <div className="job-meta">
                <span>⌖ {job.location}</span>
                <span>◷ {job.salary}</span>
                <button
  type="button"
  className="view-details-btn"
  onClick={() => setJobDetails(job)}
>
  View Details →
</button>

              </div>
              

              <div className="job-card-bottom">
                <span className="category-tag">
  {job.requiredSkills?.slice(0, 2).join(", ") || "General"}
</span>
 <button
  className="apply-btn"
  disabled={myApplications.some(
    (application) =>
      application.job?._id === job._id ||
      application.job === job._id
  )}
  onClick={() => {
    if (!user) {
      setAuthMode("login");
      setShowAuth(true);
      setMessage("Please login as a candidate to apply.");
      return;
    }

    if (user.role !== "candidate") {
      setMessage("Only candidates can apply for jobs.");
      return;
    }

    const alreadyApplied = myApplications.some(
      (application) =>
        application.job?._id === job._id ||
        application.job === job._id
    );

    if (alreadyApplied) {
      setMessage("You have already applied for this job.");
      return;
    }

    setSelectedJob(job);
  }}
>
  {myApplications.some(
    (application) =>
      application.job?._id === job._id ||
      application.job === job._id
  )
    ? "Already Applied ✓"
    : "Apply Now →"}
</button>            
              </div>
            </article>
          ))}
        </div>

        {filteredJobs.length === 0 && (
          <div className="empty-state">
            <h3>No jobs found</h3>
            <p>Try another keyword or location.</p>
          </div>
        )}
      </section>
{user?.role === "candidate" && (
        <section className="section" id="my-applications">
          <div className="section-heading">
            <div>
              <span className="eyebrow">TRACK YOUR PROGRESS</span>
              <h2>My Applications</h2>
              <p>Check the status of jobs you have applied for.</p>
            </div>
          </div>

          <div className="job-grid">
            {myApplications.map((application) => (
              <article className="company-applicant-card" key={application._id}>
                <h3>{application.job?.title || "Job no longer available"}</h3>
                <p className="company-name">
                  {application.job?.company?.companyName ||
                    application.job?.company?.name ||
                    "Company"}
                </p>
                <div className="job-meta">
                  <span>{application.job?.location || "Location unavailable"}</span>
                  <span>Status: {application.status}</span>
                </div>
                <small>
                  Applied on:{" "}
                  {new Date(application.createdAt).toLocaleDateString()}
                </small>
              </article>
            ))}
          </div>

          {myApplications.length === 0 && (
            <div className="empty-state">
              <h3>No applications yet</h3>
              <p>Apply for a job to track your application here.</p>
            </div>
          )}
        </section>
      )}
      {user?.role === "company" && (
  <section className="section">
    <div className="section-heading">
      <div>
        <span className="eyebrow">RECRUITMENT MANAGEMENT</span>
        <h2>Job Applicants</h2>
        <p>View candidates who applied for your jobs.</p>
      </div>
    </div>

    <div className="job-grid">
      {companyApplications.map((application) => (
        <article className="job-card" key={application._id}>
          <h3>{application.candidate?.name}</h3>
          <p>{application.candidate?.email}</p>
          <p>{application.job?.title}</p>
          <p>Location: {application.job?.location}</p>
          {application.resume && (
  <button
    className="resume-download-btn"
    onClick={async () => {
      try {
        const response = await api.get(
          `/applications/${application._id}/resume`,
          { responseType: "blob" }
        );

        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement("a");
        link.href = url;
        link.download = "candidate-resume.pdf";
        link.click();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        setMessage("Unable to download resume.");
      }
    }}
  >
    ↓ Download Resume
  </button>
)}
          <span className={`status-badge status-${application.status.toLowerCase()}`}>
  {application.status}
</span>

<select
className="status-select"

  value={application.status}
  onChange={async (e) => {
    const newStatus = e.target.value;

    try {
      await api.patch(
        `/applications/${application._id}/status`,
        { status: newStatus }
      );

      setCompanyApplications((prev) =>
        prev.map((item) =>
          item._id === application._id
            ? { ...item, status: newStatus }
            : item
        )
      );

      setMessage("Application status updated successfully");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Status update failed"
      );
    }
  }}
>
  <option value="Applied">Applied</option>
  <option value="Shortlisted">Shortlisted</option>
  <option value="Interview">Interview</option>
  <option value="Selected">Selected</option>
  <option value="Rejected">Rejected</option>
</select>
        </article>
      ))}
    </div>

    {companyApplications.length === 0 && (
      <div className="empty-state">
        <h3>No applicants yet</h3>
        <p>Applications for your jobs will appear here.</p>
      </div>
    )}
  </section>
)}
      <section className="company-section" id="companies">
        <span className="eyebrow">GROW YOUR CAREER</span>
        <h2>Great companies. Great possibilities.</h2>
        <p>
          Discover opportunities from companies looking for talented people.
        </p>
        <div className="company-names">
          <span>TechNova</span>
          <span>CodeCraft</span>
          <span>InnovateX</span>
          <span>DigitalWorks</span>
        </div>
      </section>

      <footer className="footer">
        <a href="#" className="brand">
          <span className="brand-icon">J</span>
          Job<span>Nexa</span>
        </a>
        <p>Connecting talent with opportunity.</p>
        <small>© 2026 JobNexa · KLANVISION MERN Internship Project</small>
      </footer>

      {message && (
        <div className="message-toast">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}
      {jobDetails && (
  <div
    className="modal-overlay"
    onClick={() => setJobDetails(null)}
  >
    <div
      className="auth-modal job-details-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => setJobDetails(null)}
      >
        ×
      </button>

      <span className="eyebrow">JOB INFORMATION</span>
      <h2>{jobDetails.title}</h2>

      <p><strong>Company:</strong> {jobDetails.company?.companyName || jobDetails.company?.name || "Company"}</p>
      <p><strong>Location:</strong> {jobDetails.location}</p>
      <p><strong>Salary:</strong> {jobDetails.salary || "Not specified"}</p>
      <p><strong>Status:</strong> {jobDetails.status || "Open"}</p>

      <h3>Job Description</h3>
      <p>{jobDetails.description || "No description available."}</p>

      <h3>Required Skills</h3>
      <p>{jobDetails.requiredSkills?.join(", ") || "Not specified"}</p>
    </div>
  </div>
)}
    {editingJob && (
  <div
    className="modal-overlay"
    onClick={() => setEditingJob(null)}
  >
    <div
      className="auth-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => setEditingJob(null)}
      >
        ×
      </button>

      <span className="eyebrow">MANAGE JOB</span>
      <h2>Edit Job</h2>

      <form onSubmit={handleEditJob}>
        <input
          placeholder="Job Title"
          required
          value={editingJob.title}
          onChange={(e) =>
            setEditingJob({ ...editingJob, title: e.target.value })
          }
        />

        <textarea
          placeholder="Job Description"
          required
          value={editingJob.description}
          onChange={(e) =>
            setEditingJob({ ...editingJob, description: e.target.value })
          }
        />

        <input
          placeholder="Skills (comma separated)"
          required
          value={Array.isArray(editingJob.requiredSkills)
            ? editingJob.requiredSkills.join(", ")
            : editingJob.requiredSkills}
          onChange={(e) =>
            setEditingJob({
              ...editingJob,
              requiredSkills: e.target.value.split(",").map((skill) => skill.trim()),
            })
          }
        />

        <input
          placeholder="Salary"
          value={editingJob.salary || ""}
          onChange={(e) =>
            setEditingJob({ ...editingJob, salary: e.target.value })
          }
        />

        <input
          placeholder="Location"
          required
          value={editingJob.location}
          onChange={(e) =>
            setEditingJob({ ...editingJob, location: e.target.value })
          }
        />

        <button className="primary-btn modal-submit" type="submit">
          Save Changes
        </button>
      </form>
    </div>
  </div>
)}
      {selectedJob && (
  <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
    <div className="auth-modal resume-modal" onClick={(e) => e.stopPropagation()}>
      <button
        className="modal-close"
        onClick={() => setSelectedJob(null)}
      >
        ×
      </button>

      <span className="eyebrow">JOB APPLICATION</span>
      <h2>Apply for {selectedJob.title}</h2>
      <p>Upload your resume in PDF format (maximum 5 MB).</p>

      <form onSubmit={submitApplication}>
        <input
          type="file"
          accept=".pdf,application/pdf"
          required
          onChange={(e) => {
            const file = e.target.files[0];

            if (file && (file.type !== "application/pdf" || file.size > 5 * 1024 * 1024)) {
              setMessage("Select a PDF file under 5 MB.");
              setResumeFile(null);
              e.target.value = "";
              return;
            }

            setResumeFile(file);
          }}
        />

        <button className="primary-btn modal-submit" type="submit">
          Submit Application
        </button>
      </form>
    </div>
  </div>
)}

      {showAuth && (
        <div
          className="modal-overlay"
          onClick={() => setShowAuth(false)}
        >
          <div
            className="auth-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowAuth(false)}
            >
              ×
            </button>

            <span className="eyebrow">WELCOME TO JOBNEXA</span>
            <h2>
              {authMode === "register"
                ? "Create your account"
                : "Welcome back"}
            </h2>
            <p>Take the next step in your career journey.</p>

            <form onSubmit={account}>
              {authMode === "register" && (
                <input
                  placeholder="Full name"
                  required
                  value={auth.name}
                  onChange={(e) =>
                    setAuth({ ...auth, name: e.target.value })
                  }
                />
              )}

              <input
                type="email"
                placeholder="Email address"
                required
                value={auth.email}
                onChange={(e) =>
                  setAuth({ ...auth, email: e.target.value })
                }
              />

              <input
                type="password"
                placeholder="Password (minimum 8 characters)"
                minLength="8"
                required
                value={auth.password}
                onChange={(e) =>
                  setAuth({ ...auth, password: e.target.value })
                }
              />

              {authMode === "register" && (
                <select
                  value={auth.role}
                  onChange={(e) =>
                    setAuth({ ...auth, role: e.target.value })
                  }
                >
                  <option value="candidate">Candidate</option>
                  <option value="company">Company</option>
                  
                </select>
              )}
              {authMode === "register" && auth.role === "candidate" && (
  <>
    <input
      type="tel"
      placeholder="Phone Number"
      required
      value={auth.phone || ""}
      onChange={(e) =>
        setAuth({ ...auth, phone: e.target.value })
      }
    />

    <input
      placeholder="Skills (comma separated)"
      value={auth.skills || ""}
      onChange={(e) =>
        setAuth({ ...auth, skills: e.target.value })
      }
    />

    <input
      placeholder="Education"
      value={auth.education || ""}
      onChange={(e) =>
        setAuth({ ...auth, education: e.target.value })
      }
    />

    <input
      placeholder="Experience (e.g. Fresher)"
      value={auth.experience || ""}
      onChange={(e) =>
        setAuth({ ...auth, experience: e.target.value })
      }
    />
  </>
)}
              {authMode === "register" && auth.role === "company" && (
  <>
    <input
      placeholder="Company Name"
      required
      value={auth.companyName || ""}
      onChange={(e) =>
        setAuth({ ...auth, companyName: e.target.value })
      }
    />
    <input
      placeholder="Company Location"
      required
      value={auth.location || ""}
      onChange={(e) =>
        setAuth({ ...auth, location: e.target.value })
      }
    />
    <input
      placeholder="Industry"
      required
      value={auth.industry || ""}
      onChange={(e) =>
        setAuth({ ...auth, industry: e.target.value })
      }
    />
  </>
)}

              <button className="primary-btn modal-submit">
                {authMode === "register" ? "Create Account" : "Login"}
              </button>
            </form>

            <p className="switch-auth">
              {authMode === "register"
                ? "Already have an account?"
                : "Don't have an account?"}
              <button
                onClick={() =>
                  setAuthMode(
                    authMode === "register" ? "login" : "register"
                  )
                }
              >
                {authMode === "register" ? "Login" : "Sign Up"}
              </button>
            </p>
          </div>
        </div>
      )}
    </main>
  );
}