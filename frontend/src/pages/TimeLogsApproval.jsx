import React, { useState, useEffect, useMemo } from "react";
import DataTable from "react-data-table-component";
import {
  MDBContainer,
  MDBCard,
  MDBCardBody,
  MDBCardTitle,
  MDBBtn,
  MDBIcon,
  MDBModal,
  MDBModalDialog,
  MDBModalContent,
  MDBModalBody,
  MDBBtnGroup,
} from "mdb-react-ui-kit";

export default function TimeLogsApproval() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All"); // New state for status filter
  const [showModal, setShowModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");

  // ✅ Sample Data
  useEffect(() => {
    const randomImage = () =>
      `https://picsum.photos/seed/${Math.floor(Math.random() * 1000)}/400`;

    const data = [
      {
        id: "001",
        name: "KUJO, JOTARO.",
        date: "Oct 24, 2025",
        timeInput: "08:00 AM",
        image: randomImage(),
        status: "Pending",
        reason: "Forgot to clock out.",
      },
      {
        id: "002",
        name: "HATAKE, KAKASHI.",
        date: "Oct 23, 2025",
        timeInput: "08:10 AM",
        image: randomImage(),
        status: "Approved",
        reason: "System error corrected.",
      },
      {
        id: "003",
        name: "IZUKU, MIDORIYA.",
        date: "Oct 22, 2025",
        timeInput: "07:58 AM",
        image: randomImage(),
        status: "Pending",
        reason: "Late approval required.",
      },
      {
        id: "004",
        name: "ITADORI, YUJI.",
        date: "Oct 21, 2025",
        timeInput: "08:02 AM",
        image: randomImage(),
        status: "Approved",
        reason: "Supervisor verified.",
      },
      {
        id: "005",
        name: "SAKATA, GINTOKI.",
        date: "Oct 20, 2025",
        timeInput: "08:15 AM",
        image: randomImage(),
        status: "Pending",
        reason: "Clock malfunction.",
      },
    ];
    setLogs(data);
    setFilteredLogs(data);
  }, []);

  // 🔍 Search and Status Filter
  useEffect(() => {
    let result = logs;

    // Filter by status
    if (statusFilter !== "All") {
      result = result.filter((log) => log.status === statusFilter);
    }

    // Filter by search
    result = result.filter(
      (log) =>
        log.name.toLowerCase().includes(search.toLowerCase()) ||
        log.id.toLowerCase().includes(search.toLowerCase())
    );

    setFilteredLogs(result);
  }, [search, statusFilter, logs]);

  // 🧱 Dynamic Columns
  const baseColumns = useMemo(() => {
    if (!logs.length) return [];

    const columnLabels = {
      id: "Employee ID",
      name: "Name",
      date: "Date",
      timeInput: "Time Input",
      image: "Image",
      reason: "Reason",
    };

    const keys = Object.keys(logs[0]).filter((key) => key !== "status");

    const generated = keys.map((key) => {
      if (key === "image") {
        return {
          name: columnLabels[key],
          cell: (row) => (
            <img
              src={row.image}
              alt="employee log"
              style={{
                width: "50px",
                height: "50px",
                borderRadius: "5px",
                objectFit: "cover",
                cursor: "pointer",
                transition: "transform 0.2s",
              }}
              onClick={() => {
                setSelectedImage(row.image);
                setShowModal(true);
              }}
              onMouseEnter={(e) => (e.target.style.transform = "scale(1.1)")}
              onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            />
          ),
          center: true,
          width: "100px",
        };
      }

      return {
        name: columnLabels[key] || key.charAt(0).toUpperCase() + key.slice(1),
        selector: (row) => row[key],
        sortable: true,
        wrap: true,
      };
    });

    generated.push({
      name: "Status",
      cell: (row) => (
        <span
          className={`badge ${
            row.status === "Approved" ? "bg-success" : "bg-warning text-dark"
          }`}
        >
          {row.status}
        </span>
      ),
      width: "130px",
      center: true,
      sortable: true,
    });

    generated.push({
      name: "Action",
      cell: (row) =>
        row.status === "Pending" ? (
          <div className="d-flex gap-2 justify-content-center">
            <MDBBtn color="success" size="sm" className="px-2">
              <MDBIcon fas icon="check" />
            </MDBBtn>
            <MDBBtn color="danger" size="sm" className="px-2">
              <MDBIcon fas icon="times" />
            </MDBBtn>
          </div>
        ) : (
          <MDBBtn color="secondary" size="sm" disabled className="px-2">
            <MDBIcon fas icon="check-circle" />
          </MDBBtn>
        ),
      width: "160px",
      center: true,
    });

    return generated;
  }, [logs]);

  // 🎨 Table Styling
  const customStyles = {
    headCells: {
      style: {
        fontWeight: "bold",
        backgroundColor: "#f8f9fa",
        color: "#374151",
        fontSize: "0.9rem",
        paddingTop: "12px",
        paddingBottom: "12px",
      },
    },
    cells: {
      style: {
        fontSize: "0.9rem",
        paddingTop: "12px",
        paddingBottom: "12px",
      },
    },
    rows: {
      style: {
        fontSize: "0.9rem",
        minHeight: "60px",
      },
    },
  };

  // 🧩 Component Layout
  return (
    <MDBContainer fluid className="p-4">
      <h3 className="fw-bold mb-4">Time Logs Approval</h3>

      <MDBCard>
        <MDBCardBody>
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
            <MDBCardTitle className="fw-bold mb-0">Logs Overview</MDBCardTitle>
            
            <div className="d-flex gap-3 align-items-center flex-wrap">
              {/* Status Filter Buttons */}
              <MDBBtnGroup>
                <MDBBtn
                  color={statusFilter === "All" ? "primary" : "light"}
                  size="sm"
                  onClick={() => setStatusFilter("All")}
                >
                  All
                </MDBBtn>
                <MDBBtn
                  color={statusFilter === "Pending" ? "warning" : "light"}
                  size="sm"
                  onClick={() => setStatusFilter("Pending")}
                >
                  Pending
                </MDBBtn>
                <MDBBtn
                  color={statusFilter === "Approved" ? "success" : "light"}
                  size="sm"
                  onClick={() => setStatusFilter("Approved")}
                >
                  Approved
                </MDBBtn>
              </MDBBtnGroup>

              {/* Search Bar */}
              <div className="input-group" style={{ width: "300px" }}>
                <span className="input-group-text bg-white border-end-0">
                  <MDBIcon fas icon="search" />
                </span>
                <input
                  type="text"
                  placeholder="Search logs..."
                  className="form-control border-start-0"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div style={{ height: "600px", overflow: "auto" }}>
            <DataTable
              columns={baseColumns}
              data={filteredLogs}
              pagination
              highlightOnHover
              striped
              responsive
              customStyles={customStyles}
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 20, 30, 50]}
              noDataComponent={
                <div className="text-center py-5">
                  <MDBIcon fas icon="inbox" size="2x" className="text-muted mb-3" />
                  <p className="text-muted">No logs found.</p>
                </div>
              }
            />
          </div>

          <div className="d-flex justify-content-between align-items-center text-muted mt-3">
            <small>
              Showing {filteredLogs.length} of {logs.length} logs
            </small>
            <small>Last updated: {new Date().toLocaleDateString()}</small>
          </div>
        </MDBCardBody>
      </MDBCard>

      {/* 🔍 Image Zoom Modal */}
      <MDBModal open={showModal} setOpen={setShowModal} tabIndex="-1">
        <MDBModalDialog size="lg" centered>
          <MDBModalContent>
            <MDBModalBody className="text-center p-2 position-relative">
              <MDBBtn
                color="light"
                floating
                size="sm"
                className="position-absolute top-0 end-0 m-2"
                onClick={() => setShowModal(false)}
                style={{ zIndex: 1 }}
              >
                <MDBIcon fas icon="times" />
              </MDBBtn>
              {selectedImage && (
                <img
                  src={selectedImage}
                  alt="Zoomed"
                  style={{
                    width: "100%",
                    height: "auto",
                    borderRadius: "10px",
                    maxHeight: "80vh",
                    objectFit: "contain",
                  }}
                />
              )}
            </MDBModalBody>
          </MDBModalContent>
        </MDBModalDialog>
      </MDBModal>
    </MDBContainer>
  );
}