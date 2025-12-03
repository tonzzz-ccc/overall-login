import React, { useState, useEffect } from "react";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";
import {
  MDBContainer,
  MDBCard,
  MDBCardBody,
  MDBCardTitle,
  MDBInput,
  MDBBtn,
} from "mdb-react-ui-kit";


export default function Employees() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);


  // 🔹 Fetch data dynamically (local JSON)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/data/employees.json");
        const data = await res.json();

        setEmployees(data);
        setFilteredEmployees(data);
      } catch (err) {
        console.error("Failed to load employees:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 🔹 Search filter
  useEffect(() => {
    const result = employees.filter((emp) => {
      const term = search.toLowerCase();
      return (
        emp.name?.toLowerCase().includes(term) ||
        emp.position?.toLowerCase().includes(term) ||
        emp.department?.toLowerCase().includes(term)
      );
    });

    setFilteredEmployees(result);
  }, [search, employees]);


  // 🔹 Table Columns
  const columns = [
    {
      name: "Empl. #",
      selector: (row) => row.id || "—",
      sortable: true,
      width: "100px",
    },
    {
      name: "Name",
      selector: (row) => row.name || "—",
      sortable: true,
    },
    {
      name: "Position",
      selector: (row) => row.position || "—",
      sortable: true,
    },
    {
      name: "Department",
      selector: (row) => row.department || "—",
      sortable: true,
    },
    {
      name: "Latest Log",
      selector: (row) => row.latestLog || "No Logs",
      sortable: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <MDBBtn
          color="success"
          size="sm"
          onClick={() => navigate(`/employee/${row.id}/logs`)}
        >
          VIEW
        </MDBBtn>
      ),
      width: "110px",
    },
  ];

  return (
    <MDBContainer
      fluid
      className="p-4"
      style={{
        backgroundColor: "#f8f9fa",
        minHeight: "100vh",
      }}
    >
      <h3 className="fw-bold mb-4">Employee Time Logs</h3>

      <MDBCard className="shadow-sm border-0" style={{ borderRadius: "12px" }}>
        <MDBCardBody className="p-4">
          <MDBCardTitle className="d-flex justify-content-between align-items-center mb-4">
            <span className="h5 mb-0 fw-bold">Employee Records</span>

            <div style={{ width: "250px" }}>
              <MDBInput
                label="Search employee..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="md"
              />
            </div>
          </MDBCardTitle>

          {loading ? (
            <div className="text-center py-5 text-muted">
              Loading employees...
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={filteredEmployees}
              pagination
              highlightOnHover
              striped
              dense
              responsive
              customStyles={{
                headCells: {
                  style: {
                    backgroundColor: "#e9ecef",
                    fontWeight: "700",
                    fontSize: "14px",
                  },
                },
                cells: {
                  style: {
                    fontSize: "15px",
                  },
                },
              }}
            />
          )}

          <div className="text-end text-muted mt-3" style={{ fontSize: "0.8rem" }}>
            Last updated: {new Date().toLocaleDateString()}
          </div>
        </MDBCardBody>
      </MDBCard>
    </MDBContainer>
  );
}
