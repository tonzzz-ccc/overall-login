// src/pages/DTRGenerator.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  MDBContainer,
  MDBRow,
  MDBCol,
  MDBCard,
  MDBCardBody,
  MDBCardTitle,
  MDBInput,
  MDBBtn,
  MDBModal,
  MDBModalDialog,
  MDBModalContent,
  MDBModalHeader,
  MDBModalTitle,
  MDBModalBody,
  MDBModalFooter,
} from "mdb-react-ui-kit";

import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import DTRReportTemplate from "../components/DTRReportTemplate.jsx";

const localizer = momentLocalizer(moment);

export default function DTRGenerator() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [manualDate, setManualDate] = useState(moment().format("YYYY-MM-DD"));
  const [manualTime, setManualTime] = useState("08:00:00");
  const [manualMode, setManualMode] = useState("CHECK IN");
  const [manualReason, setManualReason] = useState("");
  const [proofImage, setProofImage] = useState(null);

  const [events, setEvents] = useState([]);

  const leftColRef = useRef(null);
  const [leftHeight, setLeftHeight] = useState("auto");

  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);
  const [calendarTime, setCalendarTime] = useState("08:00");
  const [calendarMode, setCalendarMode] = useState("CHECK IN");
  const [calendarReason, setCalendarReason] = useState("");
  const [calendarProof, setCalendarProof] = useState(null);

  // processed rows for the template (one row per day in the selected range)
  const [processedDtrData, setProcessedDtrData] = useState([]);
  const [employeeData, setEmployeeData] = useState({
    name: "TRISTON KEITH B. MOLINA",
    idNo: "349",
    position: "Administrative Aide IV",
  });

  const [approvingOfficerData, setApprovingOfficerData] = useState({
    name: "FULBERT ALEC R. GILLEGO, RMT, MD, MSPH",
    title: "Chief of Hospital III",
    inCharge: "VERIFIED as to the prescribed office hours",
  });

  const hiddenRef = useRef(null);

  const handleCalendarClick = (slot) => {
    setSelectedCalendarDate(moment(slot.start).format("YYYY-MM-DD"));
    setCalendarModalOpen(true);
  };

  const handleCalendarSave = () => {
    const newEvent = {
      id: events.length + 1,
      title: `${moment(calendarTime, "HH:mm").format("hh:mm A")} ${calendarMode}`,
      start: new Date(`${selectedCalendarDate}T${calendarTime}:00`),
      end: new Date(
        `${selectedCalendarDate}T${moment(calendarTime, "HH:mm")
          .add(10, "minutes")
          .format("HH:mm")}:00`
      ),
      reason: calendarReason,
      proof: calendarProof ? URL.createObjectURL(calendarProof) : null,
    };

    const updatedEvents = [...events, newEvent];
    setEvents(updatedEvents);
    localStorage.setItem("dtrEvents", JSON.stringify(updatedEvents));

    setCalendarProof(null);
    setCalendarReason("");
    setCalendarTime("08:00");
    setCalendarModalOpen(false);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();

    const newEvent = {
      id: events.length + 1,
      title: `${moment(manualTime, "HH:mm:ss").format("hh:mm A")} ${manualMode}`,
      start: new Date(manualDate + "T" + manualTime),
      end: new Date(
        manualDate +
          "T" +
          moment(manualTime, "HH:mm:ss").add(10, "minutes").format("HH:mm:ss")
      ),
      reason: manualReason,
      proof: proofImage ? URL.createObjectURL(proofImage) : null,
    };

    const updatedEvents = [...events, newEvent];
    setEvents(updatedEvents);
    localStorage.setItem("dtrEvents", JSON.stringify(updatedEvents));

    setManualReason("");
    setProofImage(null);
  };

  useEffect(() => {
    const stored = localStorage.getItem("dtrEvents");
    if (stored) {
      try {
        setEvents(JSON.parse(stored));
      } catch (e) {
        console.error("Failed parsing stored dtrEvents:", e);
      }
    }
  }, []);

  useEffect(() => {
    if (leftColRef.current) {
      setLeftHeight(`${leftColRef.current.offsetHeight}px`);
    }
  }, [dateFrom, dateTo, manualDate, manualTime, manualMode, manualReason, proofImage, events]);

  //
  // ---------- Generate all days for entire month ----------
  //

  const generateFullMonthDates = (dateString) => {
    if (!dateString) return [];
    
    const date = moment(dateString, "YYYY-MM-DD");
    if (!date.isValid()) return [];

    const year = date.year();
    const month = date.month();
    
    // Get the first and last day of the month
    const firstDay = moment([year, month, 1]);
    const lastDay = moment([year, month + 1, 0]);

    const dates = [];
    let cur = firstDay.clone();
    
    while (cur.isSameOrBefore(lastDay, "day")) {
      dates.push({
        date: cur.format("MMM DD").toUpperCase(),
        day: cur.format("ddd").toUpperCase(),
        amArrival: "",
        amDeparture: "",
        pmArrival: "",
        pmDeparture: "",
        otArrival: "",
        otDeparture: "",
        undertime: "",
      });
      cur.add(1, "day");
    }
    
    return dates;
  };

  // Generate all days between start (inclusive) and end (inclusive)
  const generateDateRange = (startISO, endISO) => {
    const dates = [];
    if (!startISO || !endISO) return dates;

    const start = moment(startISO, "YYYY-MM-DD");
    const end = moment(endISO, "YYYY-MM-DD");
    if (!start.isValid() || !end.isValid() || start.isAfter(end)) return dates;

    let cur = start.clone();
    while (cur.isSameOrBefore(end, "day")) {
      dates.push({
        date: cur.format("MMM DD").toUpperCase(),
        day: cur.format("ddd").toUpperCase(),
        amArrival: "",
        amDeparture: "",
        pmArrival: "",
        pmDeparture: "",
        otArrival: "",
        otDeparture: "",
        undertime: "",
      });
      cur.add(1, "day");
    }
    return dates;
  };

  // Merge calendar events into the generated date rows
  const mergeEventsIntoDates = (dates, eventsList) => {
    // Clone to avoid mutating original
    const map = dates.map((d) => ({ ...d }));

    // For quick lookup by date string (MMM DD)
    const lookup = {};
    map.forEach((r) => {
      lookup[r.date] = r;
    });

    // Heuristic to assign times to AM/PM/OT fields
    eventsList.forEach((e) => {
      if (!e || !e.start) return;
      const key = moment(e.start).format("MMM DD").toUpperCase();
      const timeStr = moment(e.start).format("hh:mm A");
      const titleUpper = (e.title || "").toUpperCase();

      const row = lookup[key];
      if (!row) return;

      // Overtime entries
      if (titleUpper.includes("OT")) {
        if (titleUpper.includes("IN")) {
          if (!row.otArrival) row.otArrival = timeStr;
          else row.otArrival += `, ${timeStr}`;
        } else if (titleUpper.includes("OUT")) {
          if (!row.otDeparture) row.otDeparture = timeStr;
          else row.otDeparture += `, ${timeStr}`;
        } else {
          if (!row.otArrival) row.otArrival = timeStr;
          else row.otArrival += `, ${timeStr}`;
        }
        return;
      }

      // Non-OT entries (regular check in/out)
      if (titleUpper.includes("IN")) {
        if (!row.amArrival) row.amArrival = timeStr;
        else if (!row.pmArrival) row.pmArrival = timeStr;
        else row.amArrival += `, ${timeStr}`;
      } else if (titleUpper.includes("OUT")) {
        if (!row.pmDeparture) row.pmDeparture = timeStr;
        else if (!row.amDeparture) row.amDeparture = timeStr;
        else row.pmDeparture += `, ${timeStr}`;
      } else {
        if (!row.amArrival) row.amArrival = timeStr;
        else row.amArrival += `, ${timeStr}`;
      }
    });

    return map;
  };

  // Check if the date range is a full month
  const isFullMonth = (from, to) => {
    if (!from || !to) return false;
    
    const start = moment(from, "YYYY-MM-DD");
    const end = moment(to, "YYYY-MM-DD");
    
    if (!start.isValid() || !end.isValid()) return false;
    
    const firstOfMonth = moment([start.year(), start.month(), 1]);
    const lastOfMonth = moment([end.year(), end.month() + 1, 0]);
    
    return start.isSame(firstOfMonth, "day") && end.isSame(lastOfMonth, "day");
  };

  // New processEventsToDTR uses the selected date range
  const processEventsToDTR = () => {
    if (!dateFrom || !dateTo) {
      setProcessedDtrData([]);
      return;
    }

    // Validate dates
    const s = moment(dateFrom, "YYYY-MM-DD");
    const t = moment(dateTo, "YYYY-MM-DD");
    if (!s.isValid() || !t.isValid() || s.isAfter(t)) {
      setProcessedDtrData([]);
      return;
    }

    // Check if it's a full month
    let allDates;
    if (isFullMonth(dateFrom, dateTo)) {
      // Generate full month
      allDates = generateFullMonthDates(dateFrom);
    } else {
      // Generate custom range
      allDates = generateDateRange(dateFrom, dateTo);
    }

    // Merge events into that list
    const merged = mergeEventsIntoDates(allDates, events);

    setProcessedDtrData(merged);
  };

  // Re-run processing when events or date range change
  useEffect(() => {
    processEventsToDTR();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, dateFrom, dateTo]);

  //---------------------------------------
  // ⭐ GENERATE PDF AND OPEN IN NEW TAB ⭐
  //---------------------------------------
  const handleGenerate = async () => {
    if (!dateFrom || !dateTo) {
      alert("Please select both Date From and Date To.");
      return;
    }

    // Ensure template had time to update/render
    await new Promise((r) => setTimeout(r, 300));

    const input = document.getElementById("dtr-report-content");
    if (!input) return alert("DTR template not rendered.");

    try {
      const canvas = await html2canvas(input, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = 210;
      const pdfHeight = 297;

      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      // Add first page
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, imgHeight);

      // If content taller than one page, add more pages
      if (imgHeight > pdfHeight) {
        let heightLeft = imgHeight - pdfHeight;
        let position = pdfHeight;

        const pxPerMm = canvas.height / imgHeight;
        const pagePx = Math.floor(pdfHeight * pxPerMm);

        let y = pagePx;
        while (y < canvas.height) {
          const sliceCanvas = document.createElement("canvas");
          sliceCanvas.width = canvas.width;
          const sliceHeight = Math.min(pagePx, canvas.height - y);
          sliceCanvas.height = sliceHeight;
          const ctx = sliceCanvas.getContext("2d");
          ctx.drawImage(canvas, 0, y, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

          const sliceImg = sliceCanvas.toDataURL("image/png");
          const sliceHeightMm = (sliceHeight * pdfWidth) / canvas.width;

          pdf.addPage();
          pdf.addImage(sliceImg, "PNG", 0, 0, pdfWidth, sliceHeightMm);

          y += sliceHeight;
        }
      }

      const pdfBlob = pdf.output("blob");
      const fileURL = URL.createObjectURL(pdfBlob);
      window.open(fileURL, "_blank");
    } catch (err) {
      console.error("PDF generation error:", err);
      alert("Failed to generate PDF. See console for details.");
    }
  };

  //---------------------------------------
  // JSX RENDER
  //---------------------------------------
  return (
    <MDBContainer fluid className="p-4" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <MDBRow>
        {/* LEFT SIDE CONTROLS */}
        <MDBCol md="3" ref={leftColRef}>
          <MDBCard className="shadow-sm border-0 mb-4">
            <MDBCardBody>
              <MDBCardTitle className="fw-bold mb-3">DTR Generator</MDBCardTitle>

              <div className="mb-3">
                <label className="form-label">Date From</label>
                <MDBInput type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>

              <div className="mb-3">
                <label className="form-label">Date To</label>
                <MDBInput type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>

              {isFullMonth(dateFrom, dateTo) && (
                <div className="alert alert-info py-2 mb-3" style={{ fontSize: "12px" }}>
                  📅 Full month detected! All days will be included.
                </div>
              )}

              <MDBBtn color="success" block onClick={handleGenerate}>
                Generate PDF
              </MDBBtn>
            </MDBCardBody>
          </MDBCard>

          {/* MANUAL ENTRY FORM */}
          <MDBCard className="shadow-sm border-0">
            <MDBCardBody>
              <MDBCardTitle className="fw-bold mb-3">Manual Log Entry</MDBCardTitle>

              <form onSubmit={handleManualSubmit}>
                <MDBRow className="mb-3">
                  <MDBCol size="6">
                    <label className="form-label">Date</label>
                    <MDBInput type="date" value={manualDate} onChange={(e) => setManualDate(e.target.value)} />
                  </MDBCol>
                  <MDBCol size="6">
                    <label className="form-label">Time</label>
                    <MDBInput type="time" value={manualTime} onChange={(e) => setManualTime(e.target.value)} />
                  </MDBCol>
                </MDBRow>

                <div className="mb-3">
                  <label className="form-label">Reason</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    required
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label">Attach Proof</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) => setProofImage(e.target.files[0])}
                  />

                  {proofImage && (
                    <div className="mt-2 text-center">
                      <img
                        src={URL.createObjectURL(proofImage)}
                        alt="Proof"
                        style={{
                          width: "100%",
                          maxHeight: "200px",
                          objectFit: "cover",
                          borderRadius: "8px",
                        }}
                      />
                      <button type="button" className="btn btn-sm btn-outline-danger mt-2" onClick={() => setProofImage(null)}>
                        Remove Image
                      </button>
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">Mode</label>
                  <select className="form-select" value={manualMode} onChange={(e) => setManualMode(e.target.value)}>
                    <option>CHECK IN</option>
                    <option>CHECK OUT</option>
                    <option>OT CHECK IN</option>
                    <option>OT CHECK OUT</option>
                  </select>
                </div>

                <MDBBtn color="success" block type="submit">
                  Submit
                </MDBBtn>
              </form>
            </MDBCardBody>
          </MDBCard>
        </MDBCol>

        {/* RIGHT SIDE - CALENDAR */}
        <MDBCol md="9" className="d-flex">
          <MDBCard className="shadow-sm border-0 flex-grow-1" style={{ height: leftHeight }}>
            <MDBCardBody className="d-flex flex-column">
              <MDBCardTitle className="fw-bold mb-3">Time Logs</MDBCardTitle>

              <div style={{ flexGrow: 1 }}>
                <Calendar
                  localizer={localizer}
                  events={events}
                  selectable={true}
                  onSelectSlot={handleCalendarClick}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: "100%" }}
                  views={["month", "week", "day"]}
                  defaultView="month"
                  popup
                />
              </div>
            </MDBCardBody>
          </MDBCard>
        </MDBCol>
      </MDBRow>

      {/* CALENDAR MODAL */}
      <MDBModal open={calendarModalOpen} setOpen={setCalendarModalOpen} tabIndex="-1">
        <MDBModalDialog>
          <MDBModalContent>
            <MDBModalHeader>
              <MDBModalTitle>Add Log for {selectedCalendarDate}</MDBModalTitle>
              <MDBBtn className="btn-close" color="none" onClick={() => setCalendarModalOpen(false)}></MDBBtn>
            </MDBModalHeader>
            <MDBModalBody>
              <div className="mb-3">
                <label className="form-label">Time</label>
                <MDBInput type="time" value={calendarTime} onChange={(e) => setCalendarTime(e.target.value)} />
              </div>

              <div className="mb-3">
                <label className="form-label">Mode</label>
                <select className="form-select" value={calendarMode} onChange={(e) => setCalendarMode(e.target.value)}>
                  <option>CHECK IN</option>
                  <option>CHECK OUT</option>
                  <option>OT CHECK IN</option>
                  <option>OT CHECK OUT</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Reason</label>
                <textarea className="form-control" rows="2" value={calendarReason} onChange={(e) => setCalendarReason(e.target.value)}></textarea>
              </div>

              <div className="mb-3">
                <label className="form-label">Attach Proof</label>
                <input type="file" accept="image/*" className="form-control" onChange={(e) => setCalendarProof(e.target.files[0])} />

                {calendarProof && (
                  <div className="mt-2 text-center">
                    <img
                      src={URL.createObjectURL(calendarProof)}
                      alt="Proof"
                      style={{
                        width: "100%",
                        maxHeight: "200px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                    <button type="button" className="btn btn-sm btn-outline-danger mt-2" onClick={() => setCalendarProof(null)}>
                      Remove Image
                    </button>
                  </div>
                )}
              </div>
            </MDBModalBody>
            <MDBModalFooter>
              <MDBBtn color="secondary" onClick={() => setCalendarModalOpen(false)}>
                Cancel
              </MDBBtn>
              <MDBBtn color="success" onClick={handleCalendarSave}>
                Save
              </MDBBtn>
            </MDBModalFooter>
          </MDBModalContent>
         </MDBModalDialog>
        </MDBModal>


      {/* HIDDEN TEMPLATE FOR PDF CAPTURE */}
      <div
        ref={hiddenRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "210mm",
          padding: "0",
          opacity: 0,
          pointerEvents: "none",
          zIndex: -1,
          background: "#fff",
        }}
        id="dtr-report-content"
      >
        <DTRReportTemplate
          employee={employeeData}
          period={{
            dateFrom: dateFrom ? moment(dateFrom).format("MMMM D, YYYY") : "N/A",
            dateTo: dateTo ? moment(dateTo).format("MMMM D, YYYY") : "N/A",
          }}
          dtrEntries={processedDtrData}
          approvingOfficer={approvingOfficerData}
        />
      </div>
    </MDBContainer>
  );
}