// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import Dashboard from "./pages/Dashboard";
import DTRCalendar from "./pages/DTRCalendar";
import DTRGenerator from "./pages/DTRGenerator";
import Login from "./pages/Login";
import Employees from "./pages/Employees"
import TimeLogsApproval from "./pages/TimeLogsApproval";
import EmployeeManagement from "./pages/EmployeeManagement";
import EmployeeLogViewer from "./pages/EmployeeLogViewer";
import Users from "./pages/Users";
import UserCRUD from "./pages/UserCRUD";



export default function App() {
  return (
    <Router>
      <Routes>
        {/* Login Page - No Layout */}
        <Route path="/" element={<Login />} />

        {/* Protected Routes - With Layout */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          {/* ✅ Both paths render the DTRGenerator */}
          <Route path="/dtr-generator" element={<DTRGenerator />} />
          <Route path="/dtr-calendar" element={<DTRGenerator />} />


          <Route path="/time-logs-approval" element={<TimeLogsApproval/>}/>

          <Route path="/employee-management" element={<EmployeeManagement />} />

          <Route path="/employee/:id/logs" element={<EmployeeLogViewer />} />

          <Route path="employees" element={<Employees />}/>

          <Route path="/users" element={<Users />} />

          <Route path="/users-crud" element={<UserCRUD />} />
        </Route>
      </Routes>
    </Router>
  );
}
