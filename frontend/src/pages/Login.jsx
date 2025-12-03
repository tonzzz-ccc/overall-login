// src/pages/Login.jsx
import React, { useState } from "react";
import {
  MDBContainer,
  MDBBtn,
  MDBInput,
  MDBRow,
  MDBCol,
  MDBCard,
  MDBCardBody,
} from "mdb-react-ui-kit";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 🔹 Load users from local JSON file (simulating backend)
      const response = await fetch("/data/user.json"); // ✅ Updated path
      const users = await response.json();

      const user = users.find(
        (u) =>
          u.username === formData.username &&
          u.password === formData.password
      );

      if (user) {
        // ✅ Store session info
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userRole", user.role);
        localStorage.setItem("userName", user.name);

        navigate("/dashboard");
      } else {
        alert("Invalid username or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Failed to verify credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Header */}
      <div
        style={{
          backgroundColor: "#14A44D",
          color: "#fff",
          fontFamily: "Arial, sans-serif",
          padding: "1rem",
          width: "100%",
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 1000,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ marginRight: "1rem", display: "flex", gap: "0.5rem" }}>
            <img src="/doh_logo.png" alt="DOH Logo" style={{ height: "40px" }} />
            <img
              src="/mtrc_logo.png"
              alt="MTRC Logo"
              style={{ height: "40px" }}
            />
          </div>
          <div style={{ textAlign: "left" }}>
            <h1 style={{ fontSize: "1rem", margin: 0, fontWeight: "bold" }}>
              Department of Health
            </h1>
            <h2 style={{ fontSize: "1rem", margin: 0, fontWeight: "bold" }}>
              Malinao Treatment and Rehabilitation Center
            </h2>
          </div>
        </div>
      </div>

      {/* Login Section */}
      <div
        style={{
          position: "relative",
          minHeight: "100vh",
          backgroundImage: 'url("/background.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          paddingTop: "5rem",
          paddingBottom: "4rem",
        }}
      >
        {/* Dark overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            zIndex: 1,
          }}
        />

        {/* Login Form */}
        <MDBContainer
          className="d-flex justify-content-center align-items-center"
          style={{ position: "relative", zIndex: 2 }}
        >
          <MDBRow className="w-100 justify-content-center">
            <MDBCol xs="12" sm="10" md="6" lg="4">
              <MDBCard
                className="shadow-4"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  borderRadius: "25px",
                }}
              >
                <MDBCardBody>
                  <h4 className="text-center mb-4 fw-bold">User Login</h4>
                  <form onSubmit={handleSubmit}>
                    <MDBInput
                      label="User ID"
                      name="username"
                      type="text"
                      value={formData.username}
                      onChange={handleChange}
                      className="mb-4"
                      required
                    />
                    <MDBInput
                      label="Password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="mb-4"
                      required
                    />

                    <div className="d-flex justify-content-center">
                      <MDBBtn
                        type="submit"
                        color="success"
                        className="px-5 fw-bold"
                        style={{ minWidth: "120px" }}
                        disabled={loading}
                      >
                        {loading ? "Logging in..." : "Login"}
                      </MDBBtn>
                    </div>
                  </form>
                </MDBCardBody>
              </MDBCard>
            </MDBCol>
          </MDBRow>
        </MDBContainer>
      </div>

      {/* Footer */}
      <div
        style={{
          backgroundColor: "#14A44D",
          color: "#fff",
          fontFamily: "Arial, sans-serif",
          padding: "1rem",
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "fixed",
          bottom: 0,
          left: 0,
          zIndex: 1000,
          fontSize: "0.9rem",
          textAlign: "center",
          fontWeight: "bold",
        }}
      >
        #Breaking Addiction Transforming Lives <br /> #MalinaoNaBukas
      </div>
    </>
  );
}
