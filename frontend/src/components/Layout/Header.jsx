// src/components/Layout/Header.jsx
import React, { useEffect, useState } from "react";
import {
  MDBNavbar,
  MDBIcon,
  MDBDropdown,
  MDBDropdownMenu,
  MDBDropdownToggle,
  MDBDropdownItem,
} from "mdb-react-ui-kit";
import { useNavigate } from "react-router-dom";

export default function Header({
  isOpen,
  setIsOpen,
  darkMode,
  setDarkMode,
  sidebarWidth = 240,
  orgTitle = "Department of Health",
  orgSubtitle = "Malinao Treatment and Rehabilitation Center",
  systemTitle = "Management System",
  showClock = true,
  userDisplayName, // optional override
}) {
  const [dateTime, setDateTime] = useState(new Date());
  const navigate = useNavigate();

  // Load user from local storage
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  // Prefer explicit prop, fallback to name from localStorage
  const displayUser = userDisplayName || storedUser?.name || "User";

  // Live Clock
  useEffect(() => {
    if (!showClock) return;
    const interval = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, [showClock]);

  const formattedDate = dateTime.toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTime = dateTime.toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    navigate("/");
  };

  // Theme persistence
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) setDarkMode(saved === "dark");
  }, [setDarkMode]);

  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const headerStyle = {
    position: "fixed",
    top: 0,
    left: `${sidebarWidth}px`,
    width: `calc(100% - ${sidebarWidth}px)`,
    height: "70px",
    zIndex: 1030,
    transition: "left 0.3s ease, width 0.3s ease",
    display: "flex",
    alignItems: "center",
    padding: "0 20px",
  };

  return (
    <MDBNavbar
      expand="lg"
      light={!darkMode}
      className={`shadow-sm border-bottom ${darkMode ? "bg-dark" : "bg-white"}`}
      style={headerStyle}
    >
      <div className="container-fluid d-flex align-items-center justify-content-between">
        {/* LEFT */}
        <div className="d-flex align-items-center">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="btn btn-link p-0 me-3 border-0"
            style={{
              color: darkMode ? "#22c55e" : "#16a34a",
              transition: "transform 0.2s ease",
            }}
          >
            <MDBIcon fas icon="bars" size="lg" />
          </button>

          <div className="d-flex flex-column">
            <h6 className="fw-bold mb-0 text-success" style={{ fontSize: "1.1rem" }}>
              {orgTitle}
            </h6>
            <small className={darkMode ? "text-light opacity-85" : "text-muted"}>
              {orgSubtitle}
            </small>
            <small className={`fw-semibold ${darkMode ? "text-light" : "text-dark"}`}>
              {systemTitle}
            </small>
          </div>
        </div>

        {/* RIGHT */}
        <div className="d-flex align-items-center gap-3">
          {showClock && (
            <div className="text-end d-none d-md-block">
              <div
                className={`fw-semibold ${darkMode ? "text-light" : "text-dark"}`}
                style={{ fontSize: "0.85rem" }}
              >
                {formattedDate}
              </div>
              <div
                className={darkMode ? "text-light opacity-85" : "text-muted"}
                style={{ fontSize: "0.8rem" }}
              >
                {formattedTime}
              </div>
            </div>
          )}

          {/* Theme Toggle */}
          <button
            className="btn btn-link p-2 border-0"
            onClick={() => setDarkMode(!darkMode)}
            style={{
              color: darkMode ? "#fbbf24" : "#f59e0b",
              transition: "all 0.3s ease",
            }}
          >
            <MDBIcon fas icon={darkMode ? "moon" : "sun"} size="lg" />
          </button>

          {/* User Dropdown */}
          <MDBDropdown>
            <MDBDropdownToggle
              tag="a"
              className="d-flex align-items-center text-decoration-none"
              style={{
                cursor: "pointer",
                color: darkMode ? "#f8f9fa" : "#212529",
                padding: "8px 12px",
                borderRadius: "6px",
                backgroundColor: darkMode
                  ? "rgba(255,255,255,0.1)"
                  : "rgba(0,0,0,0.05)",
              }}
            >
              <MDBIcon
                fas
                icon="user-circle"
                className="me-2"
                style={{ color: darkMode ? "#22c55e" : "#16a34a", fontSize: "1.5rem" }}
              />
              <span className="fw-semibold d-none d-sm-inline">{displayUser}</span>

              <MDBIcon
                fas
                icon="chevron-down"
                size="sm"
                className="ms-2"
              />
            </MDBDropdownToggle>

            <MDBDropdownMenu dark={darkMode}>
              <MDBDropdownItem link onClick={handleLogout}>
                <MDBIcon fas icon="sign-out-alt" className="me-2" />
                <span>Logout</span>
              </MDBDropdownItem>
            </MDBDropdownMenu>
          </MDBDropdown>
        </div>
      </div>
    </MDBNavbar>
  );
}
