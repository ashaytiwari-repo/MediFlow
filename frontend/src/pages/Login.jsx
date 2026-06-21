import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="mf-auth-bg">
      <div className="mf-auth-card">

        {/* Header */}
        <div className="mf-auth-header">
          <div className="mf-auth-logo">🏥</div>
          <h1 className="mf-auth-title">MediFlow BedOps</h1>
          <p className="mf-auth-subtitle">Hospital Bed Management System</p>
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

            <button type="submit" className="mf-auth-submit">
              Sign In
            </button>
          </form>

          <div className="mf-auth-footer">
            New staff member?{" "}
            <Link to="/register" className="mf-auth-link">Create account</Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;