// src/pages/DTRCalendar.jsx
import React, { useState, useEffect } from "react";
import {
  MDBContainer,
  MDBCard,
  MDBCardBody,
  MDBCardTitle,
} from "mdb-react-ui-kit";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = momentLocalizer(moment);

export default function DTRCalendar() {
  const [events, setEvents] = useState([]);

  // ✅ Load DTR events dynamically from /data/dtr.json or localStorage
  useEffect(() => {
    const loadEvents = async () => {
      try {
        // Try localStorage first (from DTRGenerator)
        const stored = localStorage.getItem("dtrEvents");
        if (stored) {
          setEvents(JSON.parse(stored));
          return;
        }

        // Otherwise, fetch static JSON as fallback
        const res = await fetch("/data/dtr.json");
        const data = await res.json();

        // Convert string dates to real Date objects (important for Calendar)
        const parsed = data.map((event) => ({
          ...event,
          start: new Date(event.start),
          end: new Date(event.end),
        }));

        setEvents(parsed);
      } catch (err) {
        console.error("Failed to load DTR data:", err);
      }
    };

    loadEvents();
  }, []);

  // 🎨 Dynamic colors for different shift types
  const eventStyleGetter = (event) => {
    let backgroundColor = "#3174AD"; // default blue

    switch (event.resource) {
      case "Tardy Shift":
        backgroundColor = "#f0ad4e"; // yellow
        break;
      case "Leave":
        backgroundColor = "#d9534f"; // red
        break;
      case "Regular Shift":
        backgroundColor = "#5cb85c"; // green
        break;
      default:
        backgroundColor = "#0275d8"; // fallback
    }

    return {
      style: {
        backgroundColor,
        borderRadius: "5px",
        opacity: 0.85,
        color: "white",
        border: "0px",
        display: "block",
      },
    };
  };

  return (
    <MDBContainer fluid className="p-0">
      <h2 className="mb-4">Daily Time Record (DTR) Calendar</h2>

      <MDBCard className="shadow-sm border-0">
        <MDBCardBody>
          <MDBCardTitle className="mb-3">Employee Time Events</MDBCardTitle>

          <div style={{ height: "700px" }}>
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              defaultView="month"
              style={{ minHeight: "100%" }}
              eventPropGetter={eventStyleGetter}
              defaultDate={moment().toDate()}
              popup
            />
          </div>
        </MDBCardBody>
      </MDBCard>
    </MDBContainer>
  );
}
