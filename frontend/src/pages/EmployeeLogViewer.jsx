import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  MDBContainer,
  MDBCard,
  MDBCardBody,
  MDBCardTitle, // <--- Imported for DTR Generator title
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

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

// Define the initial state for a single log entry
const initialLogState = {
  selectedDate: "",
  selectedTime: "",
  reason: "",
  proofFile: null,
  logType: "CHECK IN",
};

export default function EmployeeLogViewer() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  const [logs, setLogs] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  // Consolidated state for the log entry form
  const [logForm, setLogForm] = useState(initialLogState);
  
  // 1. DTR Generator State
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Helper function to reset the log form state
  const resetLogForm = useCallback(() => {
    setLogForm(initialLogState);
  }, []);

  // Update a field in the log form state
  const handleLogFormChange = (field, value) => {
    setLogForm((prev) => ({ ...prev, [field]: value }));
  };

  // 2. Placeholder DTR Generator Function
  const handleGenerate = () => {
    if (!dateFrom || !dateTo) {
      alert("Please select both 'Date From' and 'Date To' to generate the DTR.");
      return;
    }

    console.log(`Generating DTR for Employee ${employee.id} from ${dateFrom} to ${dateTo}`);
    // ***
    // Add DTR generation logic here (e.g., filtering logs, API call, PDF generation)
    // ***
    
    alert(`DTR Generation initiated for ${dateFrom} to ${dateTo}. Check the console for details.`);
  };


  // --- Data Loading Effect ---
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/data/employees.json");
        const data = await res.json();
        const found = data.find((e) => String(e.id) === String(id));
        setEmployee(found || null);

        if (found && found.logs) {
          setLogs(found.logs);
        }
      } catch (err) {
        console.error("Error loading employee:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  // --- Handlers ---
  const handleDateClick = (info) => {
    handleLogFormChange("selectedDate", info.dateStr);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    resetLogForm();
  };

  const submitLog = () => {
    const { selectedDate, selectedTime, logType, reason, proofFile } = logForm;

    if (!selectedDate || !selectedTime) {
      alert("Please fill in both date and time.");
      return;
    }

    const newLog = {
      title: `${logType} — ${selectedTime}`,
      date: selectedDate,
      reason,
      proof: proofFile ? proofFile.name : null,
    };

    setLogs([...logs, newLog]);
    setModalOpen(false);
    resetLogForm();
  };

  // --- Rendering ---
  if (loading) {
    return <MDBContainer className="p-5 text-center">Loading...</MDBContainer>;
  }

  if (!employee) {
    return (
      <MDBContainer className="p-5 text-center">
        Employee not found.
      </MDBContainer>
    );
  }

  // Common log entry form structure (used in sidebar and modal)
  const LogEntryForm = ({ isModal }) => (
    <>
      {!isModal && ( // Only show date input in the sidebar form
        <MDBInput
          label="Date"
          type="date"
          className="mb-3"
          value={logForm.selectedDate}
          onChange={(e) => handleLogFormChange("selectedDate", e.target.value)}
        />
      )}

      <MDBInput
        label="Time"
        type="time"
        className="mb-3"
        value={logForm.selectedTime}
        onChange={(e) => handleLogFormChange("selectedTime", e.target.value)}
      />

      <MDBInput
        label="Reason"
        textarea
        rows={3}
        className="mb-3"
        value={logForm.reason}
        onChange={(e) => handleLogFormChange("reason", e.target.value)}
      />

      <input
        type="file"
        className="form-control mb-3"
        onChange={(e) => handleLogFormChange("proofFile", e.target.files[0])}
      />

      <select
        className="form-select mb-3"
        value={logForm.logType}
        onChange={(e) => handleLogFormChange("logType", e.target.value)}
      >
        <option>CHECK IN</option>
        <option>CHECK OUT</option>
        <option>OT CHECK IN</option>
        <option>OT CHECK OUT</option>
      </select>
    </>
  );

  return (
    <MDBContainer fluid className="p-4" style={{ background: "#f8f9fa" }}>
      {/* EMPLOYEE HEADER */}
      <MDBCard className="shadow-sm border-0 mb-4">
        <MDBCardBody>
          <table className="table table-sm table-bordered mt-2">
            <tbody>
              <tr>
                <td className="py-1 px-2">
                  <strong>Name</strong>
                </td>
                <td className="py-1 px-2">{employee.name}</td>
                <td className="py-1 px-2">
                  <strong>Position</strong>
                </td>
                <td className="py-1 px-2">{employee.position}</td>
              </tr>
              <tr>
                <td className="py-1 px-2">
                  <strong>ID Number</strong>
                </td>
                <td className="py-1 px-2">{employee.id}</td>
                <td className="py-1 px-2">
                  <strong>Department</strong>
                </td>
                <td className="py-1 px-2">{employee.department}</td>
              </tr>
            </tbody>
          </table>
        </MDBCardBody>
      </MDBCard>

      {/* --- CONTENT ROW --- */}
      <div className="row">
        {/* LEFT SIDE - MANUAL LOG ENTRY & DTR GENERATOR */}
        <div className="col-md-3">
          {/* MANUAL LOG ENTRY CARD */}
          <MDBCard className="shadow-sm border-0 mb-4">
            <MDBCardBody>
              <h5 className="fw-bold mb-3">Manual Log Entry</h5>
              <LogEntryForm isModal={false} />

              <MDBBtn color="success" className="w-100" onClick={submitLog}>
                SUBMIT
              </MDBBtn>
            </MDBCardBody>
          </MDBCard>

          {/* 3. DTR GENERATOR CARD (New Section) */}
          <MDBCard className="shadow-sm border-0 mb-4">
            <MDBCardBody>
              <MDBCardTitle className="fw-bold mb-3">DTR Generator</MDBCardTitle>

              <div className="mb-3">
                <label className="form-label">Date From</label>
                <MDBInput 
                    type="date" 
                    value={dateFrom} 
                    onChange={(e) => setDateFrom(e.target.value)} 
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Date To</label>
                <MDBInput 
                    type="date" 
                    value={dateTo} 
                    onChange={(e) => setDateTo(e.target.value)} 
                />
              </div>

              <MDBBtn color="success" className="w-100" onClick={handleGenerate}>
                Generate
              </MDBBtn>
            </MDBCardBody>
          </MDBCard>

        </div>

        {/* RIGHT SIDE — CALENDAR */}
        <div className="col-md-9">
          <MDBCard className="shadow-sm border-0">
            <MDBCardBody>
              <h5 className="fw-bold mb-3">Time Logs</h5>

              <FullCalendar
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                height="650px"
                events={logs}
                dateClick={handleDateClick}
              />
            </MDBCardBody>
          </MDBCard>
        </div>
      </div>

      {/* --- MODAL ON DATE CLICK --- */}
      <MDBModal open={modalOpen} setOpen={setModalOpen}>
        <MDBModalDialog centered>
          <MDBModalContent>
            <MDBModalHeader>
              <MDBModalTitle>Add Log — {logForm.selectedDate}</MDBModalTitle>
              <MDBBtn
                className="btn-close"
                color="none"
                onClick={handleModalClose}
              ></MDBBtn>
            </MDBModalHeader>

            <MDBModalBody>
              <LogEntryForm isModal={true} />
            </MDBModalBody>

            <MDBModalFooter>
              <MDBBtn color="secondary" onClick={handleModalClose}>
                Cancel
              </MDBBtn>
              <MDBBtn color="success" onClick={submitLog}>
                Add Log
              </MDBBtn>
            </MDBModalFooter>
          </MDBModalContent>
        </MDBModalDialog>
      </MDBModal>
    </MDBContainer>
  );
}