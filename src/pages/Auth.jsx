import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Auth() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await api.post("/auth/register", {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: "customer",
        });
      }
      const res = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cust-container cust-auth-wrap">
      <div className="cust-glass-card">
        <h2 style={{ marginBottom: "6px" }}>
          {isRegister ? "Create Customer Account" : "Customer Sign In"}
        </h2>
        <p style={{ color: "#4b6b5c", fontSize: "14px", marginBottom: "16px" }}>
          {isRegister
            ? "Sign up to schedule doorstep laundry pickups."
            : "Log in to book services and track your orders."}
        </p>

        {error && (
          <div className="cust-badge cust-badge-err" style={{ marginBottom: "12px", padding: "8px 12px", width: "100%" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label className="cust-label">Full Name</label>
              <input
                className="cust-input"
                type="text"
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <label className="cust-label">Phone Number</label>
              <input
                className="cust-input"
                type="text"
                required
                placeholder="9876543210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </>
          )}

          <label className="cust-label">Email Address</label>
          <input
            className="cust-input"
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <label className="cust-label">Password</label>
          <input
            className="cust-input"
            type="password"
            required
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <button
            type="submit"
            disabled={loading}
            className="cust-btn"
            style={{ width: "100%", marginTop: "20px", padding: "12px" }}
          >
            {loading ? "Please wait..." : isRegister ? "Register & Continue" : "Sign In"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "16px", fontSize: "14px", color: "#4b6b5c" }}>
          {isRegister ? "Already have an account? " : "New here? "}
          <span
            style={{ color: "#059669", fontWeight: 700, cursor: "pointer" }}
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Sign In" : "Create Account"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default Auth;