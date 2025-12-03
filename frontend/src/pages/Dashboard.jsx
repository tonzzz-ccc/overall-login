// src/pages/Dashboard.jsx (Updated)
import React, { useState, useEffect } from "react";
import { MDBSpinner } from "mdb-react-ui-kit";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
// IMPORT the new centralized API function
import { fetchPhHolidays } from "../services/api"; 

const localizer = momentLocalizer(moment);

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHolidays = async () => {
      try {
        // Call the centralized function
        const holidayEvents = await fetchPhHolidays(); 
        setEvents(holidayEvents);
      } catch (err) {
        console.error("❌ Error loading holidays in Dashboard component:", err);
        // Handle error (e.g., display a message to the user)
      } finally {
        setLoading(false);
      }
    };

    loadHolidays();
  }, []); // Dependencies remain empty

  const eventStyleGetter = (event) => ({
    style: {
      backgroundColor: "#dc3545",
      borderRadius: "6px",
      opacity: "0.9",
      color: "white",
      border: "none",
      padding: "2px 6px",
      fontWeight: "500",
    },
  });

  return (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 160px)",
        padding: "10px 20px",
        backgroundColor: "#f8f9fa",
      }}
    >
      <h4 className="fw-bold mb-3">📅 Calendar</h4>

      {loading ? (
        <div
          className="text-center d-flex flex-column justify-content-center align-items-center"
          style={{ height: "100%" }}
        >
          <MDBSpinner grow color="success" />
          <p className="mt-2">Loading Philippine holidays...</p>
        </div>
      ) : (
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{
            height: "100%",
            backgroundColor: "white",
            borderRadius: "8px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          }}
          views={["month", "week", "day"]}
          defaultView="month"
          popup
          eventPropGetter={eventStyleGetter}
        />
      )}
    </div>
  );
}