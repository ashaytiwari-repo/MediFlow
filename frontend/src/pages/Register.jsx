import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS = {
  ADMIN: "Administrator",
  NURSE: "Nurse",
  BED_COORDINATOR: "Bed Coordinator",
  HOUSEKEEPING: "Housekeeping",
};

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "NURSE",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      console.log("FULL ERROR:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Registration failed"
      );
    }
  };

  return (
    <div className="mf-auth-bg">
      <div className="mf-auth-card">

        {/* Header */}
        <div className="mf-auth-header">
          <div className="mf-auth-logo">🏥</div>
          <h1 className="mf-auth-title">Create Staff Account</h1>
          <p className="mf-auth-subtitle">Join MediFlow BedOps</p>
        </div>

        {/* Body */}
        <div className="mf-auth-body">
          {error && (
            <div className="mf-auth-error">
              <span>⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mf-auth-form">
            <div className="mf-auth-field">
              <label className="mf-label" htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                placeholder="Dr. Jane Smith"
                value={form.name}
                onChange={handleChange}
                className="mf-input"
                required
              />
            </div>

            <div className="mf-auth-field">
              <label className="mf-label" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="staff@hospital.org"
                value={form.email}
                onChange={handleChange}
                className="mf-input"
                required
              />
            </div>

            <div className="mf-auth-field">
              <label className="mf-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                className="mf-input"
                required
              />
            </div>

            <div className="mf-auth-field">
              <label className="mf-label" htmlFor="role">Staff Role</label>
              <select
                id="role"
                name="role"
                value={form.role}
                onChange={handleChange}
                className="mf-input"
              >
                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="mf-auth-submit">
              Create Account
            </button>
          </form>

          <div className="mf-auth-footer">
            Already have an account?{" "}
            <Link to="/login" className="mf-auth-link">Sign in</Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Register;