// src/pages/EmployeeManagement.jsx
import React, { useState, useEffect } from "react";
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
  MDBModalHeader,
  MDBModalTitle,
  MDBModalBody,
  MDBModalFooter,
  MDBInput,
  MDBRow,
  MDBCol,
} from "mdb-react-ui-kit";

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const emptyEmployee = {
    id: "",
    lastname: "",
    firstname: "",
    middlename: "",
    email: "",
    password: "",
    gender: "FEMALE",
    birthdate: "",
    civilStatus: "SINGLE",
    office: "",
    designation: "",
    employmentStatus: "PERMANENT",
  };

  const [selectedEmployee, setSelectedEmployee] = useState(emptyEmployee);

  const API_URL = "http://localhost:5000/employees"; // your backend URL

  /** Fetch employees */
  const fetchEmployees = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setEmployees(data);
      setFilteredEmployees(data);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  /** Live search */
  useEffect(() => {
    const result = employees.filter(
      (emp) =>
        emp.firstname?.toLowerCase().includes(search.toLowerCase()) ||
        emp.lastname?.toLowerCase().includes(search.toLowerCase()) ||
        emp.email?.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredEmployees(result);
  }, [search, employees]);

  /** Open Add modal */
  const handleAdd = () => {
    setIsEditMode(false);
    setSelectedEmployee(emptyEmployee);
    setModalOpen(true);
    console.log("Add employee");
  };

  /** Open Edit modal */
  const handleEdit = (emp) => {
    setIsEditMode(true);
    setSelectedEmployee({ ...emp });
    setModalOpen(true);
  };

  /** Delete employee */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this employee?")) return;

    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      fetchEmployees();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  /** Sanitize employee data */
  const sanitizeEmployee = (emp) => ({
    ...emp,
    birthdate: emp.birthdate === "" ? null : emp.birthdate,
    office: emp.office === "" ? null : emp.office,
    designation: emp.designation === "" ? null : emp.designation,
  });

  /** Save employee */
  const handleSave = async () => {
    if (!selectedEmployee.firstname || !selectedEmployee.lastname || !selectedEmployee.email) {
      alert("Please fill all required fields");
      return;
    }

    const finalData = sanitizeEmployee(selectedEmployee);

    try {
      const method = isEditMode ? "PUT" : "POST";
      const url = isEditMode ? `${API_URL}/${selectedEmployee.id}` : API_URL;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });

      if (!res.ok) {
        alert("Error saving employee");
        return;
      }

      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      console.error("Save error:", err);
    }
  };

  /** Table columns */
  const columns = [
    { name: "ID", selector: (row) => row.id, width: "80px" },
    { name: "Name", selector: (row) => `${row.lastname}, ${row.firstname} ${row.middlename}` },
    { name: "Email", selector: (row) => row.email },
    { name: "Gender", selector: (row) => row.gender },
    { name: "Birthdate", selector: (row) => row.birthdate },
    { name: "Civil Status", selector: (row) => row.civilStatus },
    { name: "Office", selector: (row) => row.office },
    { name: "Designation", selector: (row) => row.designation },
    { name: "Employment", selector: (row) => row.employmentStatus },
    {
      name: "Actions",
      cell: (row) => (
        <div className="d-flex gap-2">
          <MDBBtn size="sm" color="info" onClick={() => handleEdit(row)}>
            <MDBIcon fas icon="pen" />
          </MDBBtn>
          <MDBBtn size="sm" color="danger" onClick={() => handleDelete(row.id)}>
            <MDBIcon fas icon="trash" />
          </MDBBtn>
        </div>
      ),
      width: "150px",
    },
  ];

  return (
    <MDBContainer fluid className="p-4">
      <h3 className="fw-bold mb-4">Employee Management</h3>

      <MDBCard>
        <MDBCardBody>
          <div className="d-flex justify-content-between mb-3">
            <MDBCardTitle className="fw-bold mb-0">Employees</MDBCardTitle>
            <div className="d-flex gap-2">
              <input
                type="text"
                className="form-control"
                placeholder="Search..."
                style={{ width: 250 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <MDBBtn color="success" onClick={handleAdd}>
                <MDBIcon fas icon="plus" className="me-2" /> Add Employee
              </MDBBtn>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filteredEmployees}
            pagination
            highlightOnHover
            striped
            responsive
          />
        </MDBCardBody>
      </MDBCard>

      {/* Modal */}
      <MDBModal open={modalOpen} onClose={() => setModalOpen(false)} tabIndex="-1">
        <MDBModalDialog size="lg">
          <MDBModalContent>
            <MDBModalHeader>
              <MDBModalTitle>{isEditMode ? "Edit Employee" : "Add Employee"}</MDBModalTitle>
              <MDBBtn className="btn-close" color="none"onClick={() => setModalOpen(false)}></MDBBtn>
            </MDBModalHeader>

            <MDBModalBody>
              <MDBRow className="mb-3">
                <MDBCol md="4">
                  <MDBInput
                    label="Last Name"
                    value={selectedEmployee.lastname}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, lastname: e.target.value })
                    }
                  />
                </MDBCol>
                <MDBCol md="4">
                  <MDBInput
                    label="First Name"
                    value={selectedEmployee.firstname}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, firstname: e.target.value })
                    }
                  />
                </MDBCol>
                <MDBCol md="4">
                  <MDBInput
                    label="Middle Name"
                    value={selectedEmployee.middlename}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, middlename: e.target.value })
                    }
                  />
                </MDBCol>
              </MDBRow>

              <MDBRow className="mb-3">
                <MDBCol md="6">
                  <MDBInput
                    label="Id Number"
                    value={selectedEmployee.email}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, email: e.target.value })
                    }
                  />
                </MDBCol>
                <MDBCol md="6">
                  <MDBInput
                    label="Password"
                    value={selectedEmployee.password}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, password: e.target.value })
                    }
                  />
                </MDBCol>
              </MDBRow>

              <MDBRow className="mb-3">
                <MDBCol md="4">
                  <select
                    className="form-select"
                    value={selectedEmployee.gender}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, gender: e.target.value })
                    }
                  >
                    <option value="MALE">MALE</option>
                    <option value="FEMALE">FEMALE</option>
                  </select>
                </MDBCol>

                <MDBCol md="4">
                  <MDBInput
                    type="date"
                    label="Birthdate"
                    value={selectedEmployee.birthdate}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, birthdate: e.target.value })
                    }
                  />
                </MDBCol>

                <MDBCol md="4">
                  <select
                    className="form-select"
                    value={selectedEmployee.civilStatus}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, civilStatus: e.target.value })
                    }
                  >
                    <option value="SINGLE">SINGLE</option>
                    <option value="MARRIED">MARRIED</option>
                    <option value="WIDOWED">WIDOWED</option>
                    <option value="SEPARATED">SEPARATED</option>
                  </select>
                </MDBCol>
              </MDBRow>

              <MDBRow className="mb-3">
                <MDBCol md="4">
                  <MDBInput
                    label="Office"
                    value={selectedEmployee.office}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, office: e.target.value })
                    }
                  />
                </MDBCol>

                <MDBCol md="4">
                  <MDBInput
                    label="Designation"
                    value={selectedEmployee.designation}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, designation: e.target.value })
                    }
                  />
                </MDBCol>

                <MDBCol md="4">
                  <select
                    className="form-select"
                    value={selectedEmployee.employmentStatus}
                    onChange={(e) =>
                      setSelectedEmployee({ ...selectedEmployee, employmentStatus: e.target.value })
                    }
                  >
                    <option value="PERMANENT">PERMANENT</option>
                    <option value="JOW">JOW</option>
                    <option value="INTERN">INTERN</option>
                  </select>
                </MDBCol>
              </MDBRow>
            </MDBModalBody>

            <MDBModalFooter>
              <MDBBtn color="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </MDBBtn>
              <MDBBtn color="success" onClick={handleSave}>
                {isEditMode ? "Update" : "Save"}
              </MDBBtn>
            </MDBModalFooter>
          </MDBModalContent>
        </MDBModalDialog>
      </MDBModal>
    </MDBContainer>
  );
}
