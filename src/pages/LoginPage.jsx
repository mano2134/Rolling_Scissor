import { useState } from "react";
import "../styles/login.css";
import { useShop } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const { registerUser, loginUser } = useShop();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    if (mode === "register") {
      const response = await registerUser(form);
      if (response.success) {
        alert(response.message || "Registration successful!");
        setForm({ username: "", email: "", password: "" });
        setMode("login");
        navigate("/book");
      } else {
        alert(response.message || "Registration failed");
      }
    } else {
      const response = await loginUser(form);
      if (response.success) {
        alert(response.message || "Login successful!");
        setForm({ email: "", password: "" });
        navigate("/book");
      } else {
        alert(response.message || "Login failed");
      }
    }
  };

  return (
    <div className="login-wrap fade-up">
      <div className="glass-card login-card">
        <div className="login-header">
          <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>
          <p>
            {mode === "login"
              ? "Sign in to book your appointment"
              : "Register to get started"}
          </p>
        </div>

        <div className="login-form">
          {mode === "register" && (
            <div className="field">
              <label>Username</label>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Ali Raza"
              />
            </div>
          )}

          <div className="field">
            <label>Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="ali@example.com"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </div>

          <button className="btn-primary login-submit" onClick={handleSubmit}>
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>

          <button
            className="btn-ghost login-toggle"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login"
              ? "Don't have an account? Register"
              : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
}
