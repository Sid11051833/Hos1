
import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Home, Users, UserRound, Stethoscope,
  CalendarDays, ClipboardList, Settings, Bell, Search,
  Menu, Plus, Pencil, Trash2, X, HeartPulse
} from "lucide-react";
import "./style.css";

const today = new Date().toISOString().slice(0, 10);

const initialDoctors = [
  { id: 1, name: "Dr. Aarav Patel", specialty: "Cardiologist", phone: "9876543210", fee: 800 },
  { id: 2, name: "Dr. Meera Shah", specialty: "Dermatologist", phone: "9876543211", fee: 600 },
  { id: 3, name: "Dr. Rahul Desai", specialty: "Neurologist", phone: "9876543212", fee: 1000 },
  { id: 4, name: "Dr. Nisha Joshi", specialty: "Pediatrician", phone: "9876543213", fee: 700 }
];

const initialPatients = [
  { id: 1, name: "Riya Sharma", age: 24, gender: "Female", phone: "9898989898", email: "riya@gmail.com", blood: "B+", address: "Ahmedabad" },
  { id: 2, name: "Arjun Mehta", age: 35, gender: "Male", phone: "9898989897", email: "arjun@gmail.com", blood: "O+", address: "Gandhinagar" }
];

const initialAppointments = [
  { id: 1, patientId: 1, doctorId: 1, date: today, time: "10:30", reason: "Regular check-up", status: "Confirmed" },
  { id: 2, patientId: 2, doctorId: 2, date: today, time: "12:00", reason: "Skin consultation", status: "Pending" }
];

function loadData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [doctors, setDoctors] = useState(() => loadData("doctors", initialDoctors));
  const [patients, setPatients] = useState(() => loadData("patients", initialPatients));
  const [appointments, setAppointments] = useState(() => loadData("appointments", initialAppointments));
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => localStorage.setItem("doctors", JSON.stringify(doctors)), [doctors]);
  useEffect(() => localStorage.setItem("patients", JSON.stringify(patients)), [patients]);
  useEffect(() => localStorage.setItem("appointments", JSON.stringify(appointments)), [appointments]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const patientName = id =>
    patients.find(p => p.id === Number(id))?.name || "Unknown patient";

  const doctorName = id =>
    doctors.find(d => d.id === Number(id))?.name || "Unknown doctor";

  const navigate = name => {
    setPage(name);
    setSearch("");
    setMobileMenu(false);
    setModal(null);
  };

  const savePatient = data => {
    if (data.id) {
      setPatients(old => old.map(p => p.id === data.id ? data : p));
      setMessage("Patient updated successfully");
    } else {
      setPatients(old => [{ ...data, id: Date.now() }, ...old]);
      setMessage("Patient registered successfully");
    }
    setModal(null);
    navigate("Patient List");
  };

  const saveDoctor = data => {
    if (data.id) {
      setDoctors(old => old.map(d => d.id === data.id ? data : d));
      setMessage("Doctor updated successfully");
    } else {
      setDoctors(old => [{ ...data, id: Date.now() }, ...old]);
      setMessage("Doctor added successfully");
    }
    setModal(null);
  };

  const saveAppointment = data => {
    if (data.id) {
      setAppointments(old => old.map(a => a.id === data.id ? data : a));
      setMessage("Appointment updated successfully");
    } else {
      setAppointments(old => [{ ...data, id: Date.now() }, ...old]);
      setMessage("Appointment booked successfully");
    }
    setModal(null);
    navigate("My Appointments");
  };

  const removeRecord = (type, id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    if (type === "doctor") {
      setDoctors(old => old.filter(d => d.id !== id));
    }
    if (type === "patient") {
      setPatients(old => old.filter(p => p.id !== id));
    }
    if (type === "appointment") {
      setAppointments(old => old.filter(a => a.id !== id));
    }

    setMessage("Record deleted successfully");
  };

  const navigation = [
    {
      heading: "OVERVIEW",
      links: [
        ["Dashboard", LayoutDashboard],
        ["Hospital Home", Home]
      ]
    },
    {
      heading: "HOSPITAL",
      links: [
        ["Doctor List", Stethoscope],
        ["Patient Registration", UserRound],
        ["Patient List", Users],
        ["Patient Details", ClipboardList]
      ]
    },
    {
      heading: "APPOINTMENTS",
      links: [
        ["Book Appointment", CalendarDays],
        ["My Appointments", CalendarDays],
        ["Edit Appointment", Pencil]
      ]
    },
    {
      heading: "MANAGEMENT",
      links: [
        ["Doctor Management", Stethoscope],
        ["Patient Management", Users],
        ["Appointment Management", ClipboardList]
      ]
    }
  ];

  const props = {
    doctors, patients, appointments,
    patientName, doctorName, search, setSearch,
    navigate, setModal, removeRecord
  };

  function renderPage() {
    switch (page) {
      case "Dashboard":
        return <Dashboard {...props}/>;

      case "Hospital Home":
        return <HospitalHome {...props}/>;

      case "Doctor List":
        return <DoctorList {...props}/>;

      case "Patient Registration":
        return <PatientForm onSave={savePatient}/>;

      case "Patient List":
        return <PatientList {...props}/>;

      case "Patient Details":
        return <PatientDetails {...props}/>;

      case "Book Appointment":
        return <AppointmentForm {...props} onSave={saveAppointment}/>;

      case "My Appointments":
        return <AppointmentList {...props} editable/>;

      case "Edit Appointment":
        return <AppointmentList {...props} editable/>;

      case "Doctor Management":
        return <DoctorManagement {...props}/>;

      case "Patient Management":
        return <PatientManagement {...props}/>;

      case "Appointment Management":
        return <AppointmentManagement {...props}/>;

      default:
        return <Dashboard {...props}/>;
    }
  }

  return (
    <div className="app">

      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={27}/>
          </div>
          <div>
            <h2>CarePoint</h2>
            <small>HOSPITAL MANAGEMENT</small>
          </div>
          <button className="close-menu" onClick={() => setMobileMenu(false)}>
            <X/>
          </button>
        </div>

        <div className="admin-profile">
          <div className="avatar">AD</div>
          <div>
            <b>Admin Dashboard</b>
            <small>Administrator</small>
          </div>
        </div>

        <nav>
          {navigation.map(group => (
            <div className="nav-group" key={group.heading}>
              <p>{group.heading}</p>

              {group.links.map(([name, Icon]) => (
                <button
                  key={name}
                  className={`nav-link ${page === name ? "active" : ""}`}
                  onClick={() => navigate(name)}
                >
                  <Icon size={19}/>
                  {name}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-link" onClick={() => setMessage("Settings coming soon")}>
            <Settings size={19}/> Settings
          </button>
        </div>
      </aside>

      {mobileMenu && (
        <div className="overlay" onClick={() => setMobileMenu(false)}></div>
      )}

      <main className="main">

        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileMenu(true)}>
            <Menu/>
          </button>

          <div className="breadcrumb">
            Pages / <b>{page}</b>
          </div>

          <div className="top-right">
            <div className="search-box">
              <Search size={18}/>
              <input
                placeholder="Search..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <Bell size={20}/>

            <div className="top-admin">
              <div className="avatar">AD</div>
              <b>Admin</b>
            </div>
          </div>
        </header>

        <section className="content">
          {renderPage()}
        </section>

        <footer>
          © 2026 CarePoint Hospital. All Rights Reserved.
        </footer>
      </main>

      {modal && (
        <Modal
          modal={modal}
          doctors={doctors}
          patients={patients}
          onClose={() => setModal(null)}
          saveDoctor={saveDoctor}
          savePatient={savePatient}
          saveAppointment={saveAppointment}
        />
      )}

      {message && (
        <div className="toast">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

    </div>
  );
}

// REUSABLE PAGE HEADING

function Heading({ title, subtitle, action, onAction }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">CAREPOINT HOSPITAL</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      {action && (
        <button className="primary-btn" onClick={onAction}>
          <Plus size={18}/> {action}
        </button>
      )}
    </div>
  );
}

// DASHBOARD PAGE

function Dashboard({ doctors, patients, appointments, patientName, doctorName, navigate }) {
  const todayAppointments = appointments.filter(a => a.date === today);

  return (
    <>
      <Heading
        title="Dashboard"
        subtitle="Welcome back! Here is your hospital overview."
        action="Book Appointment"
        onAction={() => navigate("Book Appointment")}
      />

      <div className="welcome">
        <div>
          <span>WELCOME TO CAREPOINT</span>
          <h2>Better Healthcare Management</h2>
          <p>Manage patients, doctors and appointments easily.</p>
          <button onClick={() => navigate("Hospital Home")}>
            Explore Hospital →
          </button>
        </div>
        <HeartPulse size={100}/>
      </div>

      <div className="stats">
        <Stat title="Total Patients" value={patients.length} icon={<Users/>}/>
        <Stat title="Total Doctors" value={doctors.length} icon={<Stethoscope/>}/>
        <Stat title="Today's Appointments" value={todayAppointments.length} icon={<CalendarDays/>}/>
        <Stat title="Pending Appointments" value={appointments.filter(a => a.status === "Pending").length} icon={<ClipboardList/>}/>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>Recent Appointments</h3>
          <button className="text-btn" onClick={() => navigate("Appointment Management")}>
            View All →
          </button>
        </div>
        <AppointmentTable
          appointments={appointments.slice(0, 5)}
          patientName={patientName}
          doctorName={doctorName}
        />
      </div>

      <div className="panel quick-panel">
        <h3>Quick Actions</h3>
        <div className="quick-actions">
          <button onClick={() => navigate("Patient Registration")}>+ Register Patient</button>
          <button onClick={() => navigate("Doctor Management")}>+ Add Doctor</button>
          <button onClick={() => navigate("Book Appointment")}>+ Book Appointment</button>
          <button onClick={() => navigate("Patient List")}>View Patients</button>
        </div>
      </div>
    </>
  );
}

function Stat({ title, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

// HOSPITAL HOME PAGE

function HospitalHome({ navigate }) {
  return (
    <>
      <Heading title="Hospital Home" subtitle="Welcome to CarePoint Hospital."/>

      <div className="home-banner">
        <h2>Welcome to CarePoint Hospital</h2>
        <p>Quality healthcare with experienced doctors and modern facilities.</p>
        <button className="primary-btn" onClick={() => navigate("Book Appointment")}>
          Book Appointment
        </button>
      </div>

      <h2 className="section-title">Our Medical Services</h2>

      <div className="service-grid">
        {[
          ["General Medicine", "General health check-ups and treatment."],
          ["Cardiology", "Heart health and cardiac consultation."],
          ["Dermatology", "Skin and hair care services."],
          ["Pediatrics", "Healthcare services for children."]
        ].map(([name, description]) => (
          <div className="service-card" key={name}>
            <HeartPulse size={30}/>
            <h3>{name}</h3>
            <p>{description}</p>
          </div>
        ))}
      </div>
    </>
  );
}

// DOCTOR LIST PAGE

function DoctorList({ doctors, search }) {
  const list = doctors.filter(d =>
    (d.name + d.specialty).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Heading title="Doctor List" subtitle="View our available doctors."/>

      <div className="doctor-grid">
        {list.map(d => (
          <div className="doctor-card" key={d.id}>
            <div className="doctor-icon"><Stethoscope size={30}/></div>
            <h3>{d.name}</h3>
            <p>{d.specialty}</p>
            <p>Phone: {d.phone}</p>
            <h3>Fee: ₹{d.fee}</h3>
          </div>
        ))}
      </div>

      {list.length === 0 && <Empty/>}
    </>
  );
}

// PATIENT REGISTRATION PAGE

function PatientForm({ onSave }) {
  const [form, setForm] = useState({
    name: "", age: "", gender: "Female",
    phone: "", email: "", blood: "", address: ""
  });

  const change = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      <Heading title="Patient Registration" subtitle="Register a new hospital patient."/>

      <form className="form-panel" onSubmit={e => {
        e.preventDefault();
        onSave({ ...form, age: Number(form.age) });
      }}>
        <h3>Patient Information</h3>

        <div className="form-grid">
          <Field label="Patient Name *">
            <input name="name" value={form.name} onChange={change} required/>
          </Field>

          <Field label="Age *">
            <input type="number" name="age" min="0" max="120" value={form.age} onChange={change} required/>
          </Field>

          <Field label="Gender">
            <select name="gender" value={form.gender} onChange={change}>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </Field>

          <Field label="Phone Number *">
            <input name="phone" value={form.phone} onChange={change} required/>
          </Field>

          <Field label="Email">
            <input type="email" name="email" value={form.email} onChange={change}/>
          </Field>

          <Field label="Blood Group">
            <select name="blood" value={form.blood} onChange={change}>
              <option value="">Select Blood Group</option>
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(x =>
                <option key={x}>{x}</option>
              )}
            </select>
          </Field>

          <Field label="Address">
            <textarea name="address" value={form.address} onChange={change}/>
          </Field>
        </div>

        <button className="primary-btn" type="submit">Register Patient</button>
      </form>
    </>
  );
}

// PATIENT LIST PAGE

function PatientList({ patients, search, navigate }) {
  const list = patients.filter(p =>
    (p.name + p.phone).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Heading
        title="Patient List"
        subtitle="View all registered patients."
        action="Add Patient"
        onAction={() => navigate("Patient Registration")}
      />

      <div className="panel">
        <h3>All Patients</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Age</th><th>Gender</th>
                <th>Phone</th><th>Blood Group</th>
              </tr>
            </thead>
            <tbody>
              {list.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.age}</td>
                  <td>{p.gender}</td>
                  <td>{p.phone}</td>
                  <td>{p.blood || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <Empty/>}
        </div>
      </div>
    </>
  );
}

// PATIENT DETAILS PAGE

function PatientDetails({ patients, search }) {
  const list = patients.filter(p =>
    (p.name + p.phone).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Heading title="Patient Details" subtitle="Complete patient information."/>

      <div className="patient-grid">
        {list.map(p => (
          <div className="panel patient-detail" key={p.id}>
            <div className="patient-avatar">{p.name.charAt(0)}</div>
            <h3>{p.name}</h3>
            <p>Patient ID: {p.id}</p>
            <hr/>
            <p>Age: {p.age}</p>
            <p>Gender: {p.gender}</p>
            <p>Phone: {p.phone}</p>
            <p>Email: {p.email || "Not provided"}</p>
            <p>Blood Group: {p.blood || "Not provided"}</p>
            <p>Address: {p.address || "Not provided"}</p>
          </div>
        ))}
      </div>

      {list.length === 0 && <Empty/>}
    </>
  );
}

// APPOINTMENT BOOKING PAGE

function AppointmentForm({ doctors, patients, onSave }) {
  const [form, setForm] = useState({
    patientId: patients[0]?.id || "",
    doctorId: doctors[0]?.id || "",
    date: today,
    time: "10:00",
    reason: "",
    status: "Pending"
  });

  const change = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      <Heading title="Book Appointment" subtitle="Schedule a doctor appointment."/>

      <form className="form-panel" onSubmit={e => {
        e.preventDefault();
        onSave({
          ...form,
          patientId: Number(form.patientId),
          doctorId: Number(form.doctorId)
        });
      }}>
        <h3>Appointment Information</h3>

        <div className="form-grid">
          <Field label="Select Patient *">
            <select name="patientId" value={form.patientId} onChange={change} required>
              {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>

          <Field label="Select Doctor *">
            <select name="doctorId" value={form.doctorId} onChange={change} required>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>

          <Field label="Appointment Date *">
            <input type="date" name="date" min={today} value={form.date} onChange={change} required/>
          </Field>

          <Field label="Appointment Time *">
            <input type="time" name="time" value={form.time} onChange={change} required/>
          </Field>

          <Field label="Reason for Visit">
            <textarea name="reason" value={form.reason} onChange={change}/>
          </Field>
        </div>

        <button className="primary-btn" type="submit">Book Appointment</button>
      </form>
    </>
  );
}

// MY APPOINTMENTS AND EDIT APPOINTMENT PAGES

function AppointmentList({ appointments, patientName, doctorName, setModal, editable }) {
  return (
    <>
      <Heading
        title={editable ? "My Appointments" : "Appointments"}
        subtitle="View and manage appointment details."
      />

      <div className="panel">
        <AppointmentTable
          appointments={appointments}
          patientName={patientName}
          doctorName={doctorName}
          onEdit={a => setModal({ type: "appointment", data: a })}
        />
      </div>
    </>
  );
}

function AppointmentTable({ appointments, patientName, doctorName, onEdit }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Time</th>
            <th>Reason</th>
            <th>Status</th>
            {onEdit && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {appointments.map(a => (
            <tr key={a.id}>
              <td>{patientName(a.patientId)}</td>
              <td>{doctorName(a.doctorId)}</td>
              <td>{a.date}</td>
              <td>{a.time}</td>
              <td>{a.reason}</td>
              <td>
                <span className={`status ${a.status.toLowerCase()}`}>
                  {a.status}
                </span>
              </td>
              {onEdit && (
                <td>
                  <button className="edit-btn" onClick={() => onEdit(a)}>
                    <Pencil size={16}/>
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {appointments.length === 0 && <Empty/>}
    </div>
  );
}

// DOCTOR MANAGEMENT PAGE

function DoctorManagement({ doctors, search, setModal, removeRecord }) {
  const list = doctors.filter(d =>
    (d.name + d.specialty).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Heading
        title="Doctor Management"
        subtitle="Add, update and delete doctor information."
        action="Add Doctor"
        onAction={() => setModal({ type: "doctor" })}
      />

      <div className="panel">
        <div className="panel-heading"><h3>Doctor Records</h3></div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Specialization</th>
                <th>Phone</th><th>Fee</th><th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {list.map(d => (
                <tr key={d.id}>
                  <td>{d.name}</td>
                  <td>{d.specialty}</td>
                  <td>{d.phone}</td>
                  <td>₹{d.fee}</td>
                  <td>
                    <ActionButtons
                      onEdit={() => setModal({ type: "doctor", data: d })}
                      onDelete={() => removeRecord("doctor", d.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <Empty/>}
        </div>
      </div>
    </>
  );
}

// PATIENT MANAGEMENT PAGE

function PatientManagement({ patients, search, setModal, removeRecord, navigate }) {
  const list = patients.filter(p =>
    (p.name + p.phone).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Heading
        title="Patient Management"
        subtitle="Manage patient records."
        action="Add Patient"
        onAction={() => navigate("Patient Registration")}
      />

      <div className="panel">
        <h3>Patient Records</h3>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Age</th><th>Gender</th>
                <th>Phone</th><th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {list.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.age}</td>
                  <td>{p.gender}</td>
                  <td>{p.phone}</td>
                  <td>
                    <ActionButtons
                      onEdit={() => setModal({ type: "patient", data: p })}
                      onDelete={() => removeRecord("patient", p.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <Empty/>}
        </div>
      </div>
    </>
  );
}

// APPOINTMENT MANAGEMENT PAGE

function AppointmentManagement({ appointments, patientName, doctorName, setModal, removeRecord, navigate }) {
  return (
    <>
      <Heading
        title="Appointment Management"
        subtitle="Manage all hospital appointments."
        action="New Appointment"
        onAction={() => navigate("Book Appointment")}
      />

      <div className="panel">
        <h3>Appointment Records</h3>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th><th>Doctor</th><th>Date</th>
                <th>Time</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map(a => (
                <tr key={a.id}>
                  <td>{patientName(a.patientId)}</td>
                  <td>{doctorName(a.doctorId)}</td>
                  <td>{a.date}</td>
                  <td>{a.time}</td>
                  <td>{a.status}</td>
                  <td>
                    <ActionButtons
                      onEdit={() => setModal({ type: "appointment", data: a })}
                      onDelete={() => removeRecord("appointment", a.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <Empty/>}
        </div>
      </div>
    </>
  );
}

// REUSABLE FORM COMPONENTS

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function ActionButtons({ onEdit, onDelete }) {
  return (
    <div className="actions">
      <button className="edit-btn" onClick={onEdit} title="Edit">
        <Pencil size={15}/>
      </button>
      <button className="delete-btn" onClick={onDelete} title="Delete">
        <Trash2 size={15}/>
      </button>
    </div>
  );
}

function Empty() {
  return <p className="empty">No records found.</p>;
}

// MODAL FOR EDITING AND ADDING RECORDS

function Modal({ modal, doctors, patients, onClose, saveDoctor, savePatient, saveAppointment }) {
  const [form, setForm] = useState(() => {
    if (modal.data) return { ...modal.data };

    if (modal.type === "doctor") {
      return { name: "", specialty: "", phone: "", fee: "" };
    }

    if (modal.type === "patient") {
      return { name: "", age: "", gender: "Female", phone: "", email: "", blood: "", address: "" };
    }

    return {
      patientId: patients[0]?.id || "",
      doctorId: doctors[0]?.id || "",
      date: today,
      time: "10:00",
      reason: "",
      status: "Pending"
    };
  });

  const change = e => setForm({
    ...form,
    [e.target.name]: e.target.value
  });

  const submit = e => {
    e.preventDefault();

    if (modal.type === "doctor") {
      saveDoctor({ ...form, fee: Number(form.fee) });
    }

    if (modal.type === "patient") {
      savePatient({ ...form, age: Number(form.age) });
    }

    if (modal.type === "appointment") {
      saveAppointment({
        ...form,
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId)
      });
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-heading">
          <h2>{modal.data ? "Edit" : "Add"} {modal.type}</h2>
          <button onClick={onClose}><X/></button>
        </div>

        <form onSubmit={submit}>
          {modal.type === "doctor" && (
            <>
              <Field label="Doctor Name">
                <input name="name" value={form.name} onChange={change} required/>
              </Field>
              <Field label="Specialization">
                <input name="specialty" value={form.specialty} onChange={change} required/>
              </Field>
              <Field label="Phone">
                <input name="phone" value={form.phone} onChange={change} required/>
              </Field>
              <Field label="Consultation Fee">
                <input name="fee" type="number" value={form.fee} onChange={change} required/>
              </Field>
            </>
          )}

          {modal.type === "patient" && (
            <>
              <Field label="Patient Name">
                <input name="name" value={form.name} onChange={change} required/>
              </Field>
              <Field label="Age">
                <input name="age" type="number" value={form.age} onChange={change} required/>
              </Field>
              <Field label="Gender">
                <select name="gender" value={form.gender} onChange={change}>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </Field>
              <Field label="Phone">
                <input name="phone" value={form.phone} onChange={change} required/>
              </Field>
              <Field label="Email">
                <input name="email" type="email" value={form.email || ""} onChange={change}/>
              </Field>
              <Field label="Blood Group">
                <input name="blood" value={form.blood || ""} onChange={change}/>
              </Field>
              <Field label="Address">
                <input name="address" value={form.address || ""} onChange={change}/>
              </Field>
            </>
          )}

          {modal.type === "appointment" && (
            <>
              <Field label="Patient">
                <select name="patientId" value={form.patientId} onChange={change}>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Field>
              <Field label="Doctor">
                <select name="doctorId" value={form.doctorId} onChange={change}>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </Field>
              <Field label="Date">
                <input type="date" name="date" value={form.date} onChange={change} required/>
              </Field>
              <Field label="Time">
                <input type="time" name="time" value={form.time} onChange={change} required/>
              </Field>
              <Field label="Reason">
                <textarea name="reason" value={form.reason} onChange={change}/>
              </Field>
              <Field label="Status">
                <select name="status" value={form.status} onChange={change}>
                  <option>Pending</option>
                  <option>Confirmed</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </Field>
            </>
          )}

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-btn">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}
