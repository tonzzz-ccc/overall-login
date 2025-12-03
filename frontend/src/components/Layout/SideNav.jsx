// src/components/Layout/SideNav.jsx
import React, { useState } from "react";
import { MDBIcon } from "mdb-react-ui-kit";
import { Link, useLocation } from "react-router-dom";

const SIDEBAR_WIDTH = "240px";
const COLLAPSED_WIDTH = "78px";

const SideNav = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState(null);

  // ✅ Updated navItems
  const navItems = [
    { id: "dashboard", path: "/dashboard", icon: "home", text: "Dashboard" },
    {
      id: "employeeManagement",
      path: "/employee-management",
      icon: "users",
      text: "Employee Management",
    },
    {
      id: "dtr",
      icon: "clipboard-list",
      text: "DTR Generator",
      submenu: [
        {
          id: "calendar",
          path: "/dtr-calendar",
          icon: "calendar-alt",
          text: "DTR Calendar",
        },
        {
          id: "employees",
          path: "/employees",
          icon: "users",
          text: "Employees",
        },
      ],
    },
    // ✅ NEW MAIN BUTTON (not submenu)
    {
      id: "timeLogsApproval",
      path: "/time-logs-approval",
      icon: "check-circle",
      text: "Time Logs Approval",
    },
  ];

  const sidebarStyle = {
    width: isOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
    minHeight: "100vh",
    background: "linear-gradient(180deg, #14A44D 0%, #0b7a3d 100%)",
    color: "#fff",
    position: "fixed",
    top: 0,
    left: 0,
    transition: "width 0.3s ease",
    boxShadow: "2px 0 10px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    overflow: "hidden",
  };

  const navItemStyle = (active) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: isOpen ? "flex-start" : "center",
    padding: "12px 18px",
    margin: "4px 12px",
    borderRadius: "10px",
    gap: isOpen ? "12px" : "0",
    backgroundColor: active ? "rgba(255,255,255,0.15)" : "transparent",
    color: "#fff",
    textDecoration: "none",
    fontWeight: active ? "600" : "500",
    transition: "all 0.3s ease",
  });

  const hoverStyle = {
    backgroundColor: "rgba(255,255,255,0.1)",
    transform: "scale(1.02)",
  };

  return (
    <div style={sidebarStyle}>
      {/* Header / Logo */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          height: "70px",
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          cursor: "pointer",
          borderBottom: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        <img
          src="/mtrc_logo.png"
          alt="MTRC Logo"
          style={{
            width: "38px",
            height: "38px",
            objectFit: "contain",
            filter: "drop-shadow(0 0 2px rgba(0,0,0,0.4))",
          }}
        />
        {isOpen && (
          <h5
            className="ms-3 mb-0 fw-bold"
            style={{
              fontSize: "1.1rem",
              letterSpacing: "0.5px",
              color: "#fff",
            }}
          >
            DOH-MTRC
          </h5>
        )}
      </div>

      {/* Navigation */}
      <div style={{ flexGrow: 1, paddingTop: "15px" }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const hasSubmenu = item.submenu?.length > 0;

          return (
            <div key={item.id}>
              <Link
                to={item.path || "#"}
                style={navItemStyle(isActive)}
                onClick={() =>
                  hasSubmenu
                    ? setOpenMenu(openMenu === item.id ? null : item.id)
                    : null
                }
                onMouseEnter={(e) =>
                  Object.assign(e.currentTarget.style, hoverStyle)
                }
                onMouseLeave={(e) =>
                  Object.assign(e.currentTarget.style, navItemStyle(isActive))
                }
              >
                <MDBIcon fas icon={item.icon} />
                {isOpen && <span>{item.text}</span>}
                {isOpen && hasSubmenu && (
                  <MDBIcon
                    fas
                    icon={openMenu === item.id ? "chevron-up" : "chevron-down"}
                    style={{ marginLeft: "auto" }}
                  />
                )}
              </Link>

              {/* Submenu */}
              {hasSubmenu && openMenu === item.id && isOpen && (
                <div style={{ marginLeft: "20px" }}>
                  {item.submenu.map((sub) => {
                    const subActive = location.pathname === sub.path;
                    return (
                      <Link
                        key={sub.id}
                        to={sub.path}
                        style={{
                          ...navItemStyle(subActive),
                          backgroundColor: subActive
                            ? "rgba(255,255,255,0.15)"
                            : "rgba(255,255,255,0.05)",
                          fontSize: "0.9rem",
                        }}
                        onMouseEnter={(e) =>
                          Object.assign(e.currentTarget.style, hoverStyle)
                        }
                        onMouseLeave={(e) =>
                          Object.assign(
                            e.currentTarget.style,
                            navItemStyle(subActive)
                          )
                        }
                      >
                        <MDBIcon fas icon={sub.icon} />
                        {sub.text}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Collapse Button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          height: "60px",
          borderTop: "1px solid rgba(255,255,255,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          backgroundColor: "rgba(255,255,255,0.05)",
          transition: "all 0.3s ease",
        }}
      >
        <MDBIcon
          fas
          icon={isOpen ? "chevron-left" : "chevron-right"}
          style={{ fontSize: "1.2rem", color: "#fff" }}
        />
      </div>
    </div>
  );
};

export default SideNav;
