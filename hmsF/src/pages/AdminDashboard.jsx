import { useState } from "react";

import "../AdminAppointments.css";
import "../AddDoctor.css";
import "../AdminDoctors.css";

import AdminAppointments from "../components/Admin/AdminAppointments";
import AddDoctor from "../components/Admin/AddDoctor";
import AdminDoctors from "../components/Admin/AdminDoctors";
import AdminPatientHistory from "../components/Admin/AdminPatientHistory";
import AdminOverview from "../components/Admin/AdminOverview";
import AdminPayments from "../components/Admin/AdminPayments";

function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("overview");

  return (
    <div className="admin-dashboard">
      <div className="admin-nav">
        <button
          className={activeSection === "appointments" ? "active" : ""}
          onClick={() => setActiveSection("appointments")}
        >
          Appointments
        </button>

        <button
          className={activeSection === "addDoctor" ? "active" : ""}
          onClick={() => setActiveSection("addDoctor")}
        >
          Add Doctor
        </button>

        <button
          className={activeSection === "viewDoctor" ? "active" : ""}
          onClick={() => setActiveSection("viewDoctor")}
        >
          View All Doctors
        </button>

        <button
          className={activeSection === "patientHistory" ? "active" : ""}
          onClick={() => setActiveSection("patientHistory")}
        >
          Patient History
        </button>

        <button
          className={activeSection === "payments" ? "active" : ""}
          onClick={() => setActiveSection("payments")}
        >
          Payment Management
        </button>

        <button
          onClick={() => setActiveSection("overview")}
          className={activeSection === "overview" ? "active" : ""}
        >
          Overview
        </button>
      </div>

      {activeSection === "appointments" && <AdminAppointments />}

      {activeSection === "addDoctor" && <AddDoctor />}

      {activeSection === "viewDoctor" && <AdminDoctors />}

      {activeSection === "patientHistory" && <AdminPatientHistory />}

      {activeSection === "payments" && <AdminPayments />}

      {activeSection === "overview" && <AdminOverview />}
    </div>
  );
}

export default AdminDashboard;
