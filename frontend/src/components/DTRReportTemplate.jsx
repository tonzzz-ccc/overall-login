import React from "react";

export default function DTRReportTemplate({
  employee,
  dateFrom,
  dateTo,
  dtrData,
  approvingOfficer,
  totalHours,
}) {
  // If essential data is missing, render a placeholder
  if (!employee || !approvingOfficer || !dtrData) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        Loading DTR...
      </div>
    );
  }

  return (
    <div
      id="dtr-report-content"
      style={{
        width: "210mm",
        minHeight: "297mm",
        padding: "20px",
        margin: "0 auto",
        fontFamily: "Arial, sans-serif",
        fontSize: "11px",
        backgroundColor: "#fff",
        color: "#000",
      }}
    >
      {/* HEADER */}
      <div style={{ textAlign: "center", marginBottom: "10px" }}>
        <div style={{ fontSize: "14px", fontWeight: "bold" }}>
          MALINAO TREATMENT AND REHABILITATION CENTER
        </div>
        <div style={{ fontSize: "14px", fontWeight: "bold" }}>DAILY TIME RECORD</div>
      </div>

      {/* EMPLOYEE INFO */}
      <div style={{ marginBottom: "15px" }}>
        <div
          style={{
            marginBottom: "8px",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontWeight: "bold" }}>{employee.name || "-"}</span>
          <span>
            <span style={{ fontWeight: "bold" }}>POSITION: </span>
            {employee.position || "-"}
          </span>
        </div>

        <div style={{ marginBottom: "8px" }}>
          <span style={{ fontWeight: "bold" }}>ID NO. {employee.id || "-"}</span>
        </div>

        <div>
          <span style={{ fontWeight: "bold" }}>FOR THE PERIOD: </span>
          {dateFrom || "-"} TO {dateTo || "-"}
        </div>
      </div>

      {/* TABLE */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          border: "1px solid black",
          marginBottom: "20px",
          fontSize: "10px",
        }}
      >
        <thead>
          <tr>
            <th style={th}>DATE</th>
            <th style={th}>DAY</th>
            <th colSpan="2" style={th}>
              A.M.
            </th>
            <th colSpan="2" style={th}>
              P.M.
            </th>
            <th colSpan="2" style={th}>
              OVERTIME
            </th>
            <th style={th}>UNDERTIME / LATE</th>
          </tr>
          <tr>
            <th style={subTh}></th>
            <th style={subTh}></th>
            <th style={subTh}>Arrival</th>
            <th style={subTh}>Departure</th>
            <th style={subTh}>Arrival</th>
            <th style={subTh}>Departure</th>
            <th style={subTh}>Arrival</th>
            <th style={subTh}>Departure</th>
            <th style={subTh}>Hours / Min</th>
          </tr>
        </thead>
        <tbody>
          {dtrData.length > 0 ? (
            dtrData.map((entry, idx) => (
              <tr key={idx}>
                <td style={td}>{entry.date || "-"}</td>
                <td style={td}>{entry.day || "-"}</td>
                <td style={td}>{entry.amArrival || "-"}</td>
                <td style={td}>{entry.amDeparture || "-"}</td>
                <td style={td}>{entry.pmArrival || "-"}</td>
                <td style={td}>{entry.pmDeparture || "-"}</td>
                <td style={td}>{entry.otArrival || "-"}</td>
                <td style={td}>{entry.otDeparture || "-"}</td>
                <td style={td}>{entry.undertime || "-"}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td style={td} colSpan="9">
                No DTR data available
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* TOTAL */}
      <div style={{ marginBottom: "20px" }}>
        <span style={{ fontWeight: "bold" }}>TOTAL: </span>
        {totalHours || "-"}
      </div>

      {/* CERTIFICATION */}
      <div style={{ marginBottom: "30px", fontSize: "10px", lineHeight: "1.6" }}>
        <p>
          I CERTIFY on my honor that the above is true and correct report of
          the hours of work performed, record of which was made daily at the
          time of arrival and departure from office.
        </p>
      </div>

      {/* SIGNATURE */}
      <div
        style={{
          marginBottom: "40px",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div style={{ width: "250px", textAlign: "center" }}>
          <div
            style={{
              borderBottom: "1px solid black",
              paddingBottom: "5px",
              marginBottom: "5px",
              fontWeight: "bold",
            }}
          >
            {employee.name || "-"}
          </div>
          <div style={{ fontSize: "9px" }}>Employee Signature</div>
        </div>
      </div>

      {/* APPROVING OFFICER */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: "300px",
            margin: "0 auto",
            marginBottom: "5px",
            borderBottom: "1px solid black",
            fontWeight: "bold",
            paddingBottom: "5px",
          }}
        >
          {approvingOfficer.name || "-"}
        </div>
        <div style={{ fontSize: "9px" }}>
          Verified as to prescribed office hours
        </div>
        <div style={{ fontSize: "9px" }}>{approvingOfficer.title || "IN-CHARGE"}</div>
      </div>
    </div>
  );
}

const th = {
  border: "1px solid black",
  padding: "4px",
  textAlign: "center",
};

const subTh = {
  border: "1px solid black",
  padding: "2px",
  textAlign: "center",
  fontSize: "9px",
};

const td = {
  border: "1px solid black",
  padding: "4px",
  textAlign: "center",
  fontSize: "10px",
};
