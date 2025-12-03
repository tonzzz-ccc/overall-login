import React, { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import SideNav from "./SideNav";
import Header from "./Header.jsx";

const SIDEBAR_WIDTH = 240;
const COLLAPSED_WIDTH = 70;
const HEADER_HEIGHT = 75; // slightly taller for better spacing

export default function Layout() {
  const [isOpen, setIsOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const location = useLocation();

  // Detect specific routes (optional)
  const isCalendarPage = location.pathname.toLowerCase().includes("calendar");
  const isDtrPage =
    location.pathname.toLowerCase().includes("time-logs") ||
    location.pathname.toLowerCase().includes("dtr");

  // Apply dark mode styles globally
  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? "#1e293b" : "#f9f9f9";
    document.body.style.color = darkMode ? "#f1f5f9" : "#111827";
  }, [darkMode]);

  // Dynamic sidebar width
  const sidebarWidth = isOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH;

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        backgroundColor: darkMode ? "#1e293b" : "#f9f9f9",
        color: darkMode ? "#f1f5f9" : "#111827",
        transition: "all 0.3s ease",
        overflow: "hidden",
      }}
    >
      {/* Sidebar */}
      <SideNav isOpen={isOpen} setIsOpen={setIsOpen} darkMode={darkMode} />

      {/* Main Area */}
      <div
        style={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          backgroundColor: darkMode ? "#0f172a" : "#f9f9f9",
          transition: "margin-left 0.3s ease, background-color 0.3s ease",
          marginLeft: `${sidebarWidth}px`,
          overflowX: "hidden",
          position: "relative",
        }}
      >
        {/* Fixed Header */}
        <Header
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          sidebarWidth={sidebarWidth}
        />

        {/* Main Content */}
        <main
          style={{
            flexGrow: 1,
            marginTop: `${HEADER_HEIGHT + 1}px`, // Always below header
            
            transition: "all 0.3s ease",
            display: "flex",
            justifyContent: "flex-start", // ✅ Left-align all content
            alignItems: "flex-start",
            minHeight: `calc(100vh - ${HEADER_HEIGHT}px)`,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: isCalendarPage ? "100%" : "2000px",
              margin: "0", // ✅ Remove centering margin
              paddingRight: isCalendarPage ? "10px" : "0",
            }}
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
