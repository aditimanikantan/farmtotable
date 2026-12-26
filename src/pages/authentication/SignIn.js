import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getCurrentUser, errorMessage } from "../../api.js";
import "./SignIn.css";

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post("/signin", { email, password });
      localStorage.setItem("token", response.data.token);
      setEmail("");
      setPassword("");
      navigate(getCurrentUser()?.userType === "admin" ? "/admin" : "/shop");
    } catch (err) {
      setError(errorMessage(err, "Invalid email or password"));
    }
  };

  return (
    <div className="form-container sign-in-container">
      <form onSubmit={handleSubmit}>
        <h1>Sign in</h1>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          required
        />
        {error && <div className="error-message">{error}</div>}
        <button type="submit">Sign In</button>
      </form>
      <div className="signup-link">
        <p>
          Don't have an account? <a href="/signup">Sign Up</a>
        </p>
      </div>
    </div>
  );
}

export default SignIn;
