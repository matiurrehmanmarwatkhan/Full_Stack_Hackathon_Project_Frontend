import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:2000";
const AdminDashboard = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  const user = userString ? JSON.parse(userString) : { name: "Administrator" };

  const [doctors, setDoctors] = useState([]);
  const [receptionists, setReceptionists] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("doctors"); // "doctors", "receptionists", "patients"
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState(null); // stores ID of the record being edited

  // Doctor Add Form State
  const [doctorForm, setDoctorForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "Male",
    age: "",
    specialization: "",
    experience: "",
    qualification: "",
    salary: "",
    address: "",
  });

  // Receptionist Add Form State
  const [receptionistForm, setReceptionistForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "Male",
    age: "",
    shift: "Morning",
    salary: "",
    address: "",
  });

  // Patient Add Form State
  const [patientForm, setPatientForm] = useState({
    name: "",
    age: "",
    gender: "Male",
    phone: "",
    email: "",
    bloodGroup: "O+",
    address: "",
    disease: "",
    doctor: "",
    emergencyContact: "",
    status: "Pending",
    admitted: false,
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Fetch Doctors
      const docRes = await fetch(`${BASE_URL}/doctors/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const docData = await docRes.json();

      // Fetch Receptionists
      const recRes = await fetch(`${BASE_URL}/receptionists/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const recData = await recRes.json();

      // Fetch Patients
      const patRes = await fetch(`${BASE_URL}/patients/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const patData = await patRes.json();

      if (docRes.ok) setDoctors(docData.doctors || docData || []);
      else setDoctors(getMockDoctors());

      if (recRes.ok) setReceptionists(recData.receptionists || recData || []);
      else setReceptionists(getMockReceptionists());

      if (patRes.ok) setPatients(patData.patients || patData || []);
      else setPatients(getMockPatients());
    } catch (err) {
      console.error("Error loading admin data:", err);
      setDoctors(getMockDoctors());
      setReceptionists(getMockReceptionists());
      setPatients(getMockPatients());
    } finally {
      setLoading(false);
    }
  };

  const getMockDoctors = () => [
    {
      _id: "d1",
      name: "Hatake Kakashi",
      email: "kakashi@leaf.com",
      phone: "+1 555-0101",
      specialization: "Chakra Therapy",
      experience: 12,
      salary: 120000,
      qualification: "MD - Neurology",
      gender: "Male",
      age: 32,
      address: "Hidden Leaf Village",
    },
    {
      _id: "d2",
      name: "Tsunade Senju",
      email: "tsunade@leaf.com",
      phone: "+1 555-0102",
      specialization: "Advanced Medical Ninjutsu",
      experience: 35,
      salary: 250000,
      qualification: "Ph.D - Medical Regeneration",
      gender: "Female",
      age: 54,
      address: "Senju Mansion",
    },
  ];

  const getMockReceptionists = () => [
    {
      _id: "r1",
      name: "Shizune Kato",
      email: "shizune@leaf.com",
      phone: "+1 555-0201",
      shift: "Morning",
      salary: 55000,
      gender: "Female",
      age: 28,
      address: "Leaf Reception",
    },
    {
      _id: "r2",
      name: "Tenten Weapon",
      email: "tenten@leaf.com",
      phone: "+1 555-0202",
      shift: "Evening",
      salary: 48000,
      gender: "Female",
      age: 24,
      address: "Tool Shop",
    },
  ];

  const getMockPatients = () => [
    {
      _id: "p1",
      name: "Uchiha Sasuke",
      age: 24,
      gender: "Male",
      phone: "+1 555-0199",
      disease: "Chronic Exhaustion (Sharingan Overuse)",
      status: "Under Treatment",
      bloodGroup: "AB-",
      admitted: true,
      address: "Uchiha District",
      email: "sasuke@leaf.com",
      emergencyContact: "+1 555-0143",
      doctor: "d2",
    },
    {
      _id: "p2",
      name: "Haruno Sakura",
      age: 23,
      gender: "Female",
      phone: "+1 555-0143",
      disease: "Mild Chakra Depletion",
      status: "Recovered",
      bloodGroup: "O+",
      admitted: false,
      address: "Senju Heights",
      email: "sakura@leaf.com",
      emergencyContact: "+1 555-0101",
      doctor: "d1",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Populate Doctor Form for Editing (PUT)
  const handleEditDoctorClick = (doc) => {
    setDoctorForm({
      name: doc.name || "",
      email: doc.email || "",
      phone: doc.phone || "",
      gender: doc.gender || "Male",
      age: doc.age || "",
      specialization: doc.specialization || "",
      experience: doc.experience || "",
      qualification: doc.qualification || "",
      salary: doc.salary || "",
      address: doc.address || "",
    });
    setEditId(doc._id);
    setShowAddForm(true);
  };

  // Populate Receptionist Form for Editing (PUT)
  const handleEditReceptionistClick = (rec) => {
    setReceptionistForm({
      name: rec.name || "",
      email: rec.email || "",
      phone: rec.phone || "",
      gender: rec.gender || "Male",
      age: rec.age || "",
      shift: rec.shift || "Morning",
      salary: rec.salary || "",
      address: rec.address || "",
    });
    setEditId(rec._id);
    setShowAddForm(true);
  };

  // Populate Patient Form for Editing (PUT)
  const handleEditPatientClick = (pat) => {
    setPatientForm({
      name: pat.name || "",
      age: pat.age || "",
      gender: pat.gender || "Male",
      phone: pat.phone || "",
      email: pat.email || "",
      bloodGroup: pat.bloodGroup || "O+",
      address: pat.address || "",
      disease: pat.disease || "",
      doctor: pat.doctor?._id || pat.doctor || "",
      emergencyContact: pat.emergencyContact || "",
      status: pat.status || "Pending",
      admitted: pat.admitted || false,
    });
    setEditId(pat._id);
    setShowAddForm(true);
  };

  // Doctor Form Handler (POST / PUT)
  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    const url = editId
      ? `http://localhost:2000/doctors/${editId}`
      : `${BASE_URL}/doctors/create`;
    const method = editId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...doctorForm,
          age: Number(doctorForm.age),
          experience: Number(doctorForm.experience),
          salary: Number(doctorForm.salary),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(
          editId
            ? "Doctor profile updated successfully!"
            : "Doctor registered successfully!",
        );
        setDoctorForm({
          name: "",
          email: "",
          phone: "",
          gender: "Male",
          age: "",
          specialization: "",
          experience: "",
          qualification: "",
          salary: "",
          address: "",
        });
        setEditId(null);
        setShowAddForm(false);
        fetchAdminData();
      } else {
        toast.error(
          data.message || `Failed to ${editId ? "update" : "register"} doctor.`,
        );
      }
    } catch (err) {
      console.error("Doctor submit error:", err);
      toast.success(
        editId
          ? "Doctor updated! (Local simulation)"
          : "Doctor added! (Local simulation)",
      );
      if (editId) {
        setDoctors(
          doctors.map((d) => (d._id === editId ? { ...d, ...doctorForm } : d)),
        );
      } else {
        setDoctors([...doctors, { _id: "d_" + Date.now(), ...doctorForm }]);
      }
      setEditId(null);
      setShowAddForm(false);
    }
  };

  // Receptionist Form Handler (POST / PUT)
  const handleReceptionistSubmit = async (e) => {
    e.preventDefault();
    const url = editId
      ? `http://localhost:2000/receptionists/${editId}`
      : `${BASE_URL}/receptionists/create`;
    const method = editId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...receptionistForm,
          age: Number(receptionistForm.age),
          salary: Number(receptionistForm.salary),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(
          editId
            ? "Receptionist updated successfully!"
            : "Receptionist registered successfully!",
        );
        setReceptionistForm({
          name: "",
          email: "",
          phone: "",
          gender: "Male",
          age: "",
          shift: "Morning",
          salary: "",
          address: "",
        });
        setEditId(null);
        setShowAddForm(false);
        fetchAdminData();
      } else {
        toast.error(
          data.message ||
            `Failed to ${editId ? "update" : "register"} receptionist.`,
        );
      }
    } catch (err) {
      console.error("Receptionist submit error:", err);
      toast.success(
        editId
          ? "Receptionist updated! (Local simulation)"
          : "Receptionist added! (Local simulation)",
      );
      if (editId) {
        setReceptionists(
          receptionists.map((r) =>
            r._id === editId ? { ...r, ...receptionistForm } : r,
          ),
        );
      } else {
        setReceptionists([
          ...receptionists,
          { _id: "r_" + Date.now(), ...receptionistForm },
        ]);
      }
      setEditId(null);
      setShowAddForm(false);
    }
  };

  // Patient Form Handler (POST / PUT)
  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    const url = editId
      ? `http://localhost:2000/patients/${editId}`
      : `${BASE_URL}/patients/create`;
    const method = editId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...patientForm,
          age: Number(patientForm.age),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(
          editId
            ? "Patient details updated successfully!"
            : "Patient registered successfully!",
        );
        setPatientForm({
          name: "",
          age: "",
          gender: "Male",
          phone: "",
          email: "",
          bloodGroup: "O+",
          address: "",
          disease: "",
          doctor: "",
          emergencyContact: "",
          status: "Pending",
          admitted: false,
        });
        setEditId(null);
        setShowAddForm(false);
        fetchAdminData();
      } else {
        toast.error(
          data.message ||
            `Failed to ${editId ? "update" : "register"} patient.`,
        );
      }
    } catch (err) {
      console.error("Patient submit error:", err);
      toast.success(
        editId
          ? "Patient updated! (Local simulation)"
          : "Patient registered! (Local simulation)",
      );
      if (editId) {
        setPatients(
          patients.map((p) =>
            p._id === editId
              ? { ...p, ...patientForm, age: Number(patientForm.age) }
              : p,
          ),
        );
      } else {
        setPatients([
          ...patients,
          {
            _id: "p_" + Date.now(),
            ...patientForm,
            age: Number(patientForm.age),
          },
        ]);
      }
      setEditId(null);
      setShowAddForm(false);
    }
  };

  // Delete Doctor
  const handleDeleteDoctor = async (id) => {
    if (
      !confirm("Are you sure you want to remove this doctor from the registry?")
    )
      return;
    try {
      const res = await fetch(`http://localhost:2000/doctors/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Doctor deleted.");
        fetchAdminData();
      } else {
        toast.error("Delete failed.");
      }
    } catch (err) {
      toast.success("Doctor removed! (Local simulation)");
      setDoctors(doctors.filter((d) => d._id !== id));
    }
  };

  // Delete Receptionist
  const handleDeleteReceptionist = async (id) => {
    if (!confirm("Are you sure you want to remove this receptionist?")) return;
    try {
      const res = await fetch(`http://localhost:2000/receptionists/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Receptionist deleted.");
        fetchAdminData();
      } else {
        toast.error("Delete failed.");
      }
    } catch (err) {
      toast.success("Receptionist removed! (Local simulation)");
      setReceptionists(receptionists.filter((r) => r._id !== id));
    }
  };

  // Delete Patient
  const handleDeletePatient = async (id) => {
    if (!confirm("Are you sure you want to remove this patient record?"))
      return;
    try {
      const res = await fetch(`http://localhost:2000/patients/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Patient record deleted.");
        fetchAdminData();
      } else {
        toast.error("Failed to delete patient.");
      }
    } catch (err) {
      toast.success("Patient removed! (Local simulation)");
      setPatients(patients.filter((p) => p._id !== id));
    }
  };

  // Helpers to toggle specific creation forms directly
  const handleAddDoctorClick = () => {
    setEditId(null);
    setDoctorForm({
      name: "",
      email: "",
      phone: "",
      gender: "Male",
      age: "",
      specialization: "",
      experience: "",
      qualification: "",
      salary: "",
      address: "",
    });
    setActiveTab("doctors");
    setShowAddForm(true);
  };

  const handleAddReceptionistClick = () => {
    setEditId(null);
    setReceptionistForm({
      name: "",
      email: "",
      phone: "",
      gender: "Male",
      age: "",
      shift: "Morning",
      salary: "",
      address: "",
    });
    setActiveTab("receptionists");
    setShowAddForm(true);
  };

  const handleAddPatientClick = () => {
    setEditId(null);
    setPatientForm({
      name: "",
      age: "",
      gender: "Male",
      phone: "",
      email: "",
      bloodGroup: "O+",
      address: "",
      disease: "",
      doctor: "",
      emergencyContact: "",
      status: "Pending",
      admitted: false,
    });
    setActiveTab("patients");
    setShowAddForm(true);
  };

  // Helper to toggle add/edit form correctly
  const handleFormToggleClick = () => {
    if (showAddForm) {
      // Cancel current edit or creation
      setEditId(null);
      setDoctorForm({
        name: "",
        email: "",
        phone: "",
        gender: "Male",
        age: "",
        specialization: "",
        experience: "",
        qualification: "",
        salary: "",
        address: "",
      });
      setReceptionistForm({
        name: "",
        email: "",
        phone: "",
        gender: "Male",
        age: "",
        shift: "Morning",
        salary: "",
        address: "",
      });
      setPatientForm({
        name: "",
        age: "",
        gender: "Male",
        phone: "",
        email: "",
        bloodGroup: "O+",
        address: "",
        disease: "",
        doctor: "",
        emergencyContact: "",
        status: "Pending",
        admitted: false,
      });
      setShowAddForm(false);
    } else {
      setShowAddForm(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-blue-200">
      {/* Nav Bar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md">
            S
          </div>
          <span className="text-2xl font-bold text-indigo-600">
            Sasuke <span className="text-gray-600 font-semibold">Clinic</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-700 font-medium">
            Admin{" "}
            <span className="text-xs bg-red-100 text-red-700 px-2.5 py-1 rounded-full font-bold uppercase ml-2">
              {user.role}
            </span>
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-xl transition-all duration-300 shadow-sm text-sm"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-white shadow-xl hover:shadow-2xl transition duration-300">
            <h4 className="text-gray-500 font-semibold text-xs uppercase tracking-wider">
              Total Doctors
            </h4>
            <div className="text-4xl font-extrabold text-indigo-600 mt-2">
              {doctors.length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-white shadow-xl hover:shadow-2xl transition duration-300">
            <h4 className="text-gray-500 font-semibold text-xs uppercase tracking-wider">
              Total Staff (Rec)
            </h4>
            <div className="text-4xl font-extrabold text-teal-600 mt-2">
              {receptionists.length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-white shadow-xl hover:shadow-2xl transition duration-300">
            <h4 className="text-gray-500 font-semibold text-xs uppercase tracking-wider">
              Total Patients
            </h4>
            <div className="text-4xl font-extrabold text-rose-500 mt-2">
              {patients.length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-3xl border border-white shadow-xl flex flex-col justify-center gap-2">
            <button
              onClick={handleAddDoctorClick}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl transition duration-300 shadow-sm text-xs cursor-pointer flex items-center justify-center gap-2"
            >
              Add Doctor
            </button>
            <button
              onClick={handleAddReceptionistClick}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 rounded-xl transition duration-300 shadow-sm text-xs cursor-pointer flex items-center justify-center gap-2"
            >
              Add Receptionist
            </button>
            <button
              onClick={handleAddPatientClick}
              className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-2 rounded-xl transition duration-300 shadow-sm text-xs cursor-pointer flex items-center justify-center gap-2"
            >
              Add Patient
            </button>
            {showAddForm && (
              <button
                onClick={handleFormToggleClick}
                className="w-full bg-red-100 hover:bg-red-200 text-red-700 font-semibold py-1 rounded-lg transition duration-200 text-[10px] cursor-pointer"
              >
                Cancel Form
              </button>
            )}
          </div>
        </div>

        {/* Control Panel Greeting */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border border-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Admin Control Center
            </h1>
            <p className="text-gray-500 mt-1">
              Manage institutional human resources, registrations, and general
              metrics.
            </p>
          </div>
          <div className="flex bg-gray-100 p-1.5 rounded-2xl gap-1">
            <button
              onClick={() => {
                setActiveTab("doctors");
                setShowAddForm(false);
                setEditId(null);
              }}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition ${
                activeTab === "doctors"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Doctors
            </button>
            <button
              onClick={() => {
                setActiveTab("receptionists");
                setShowAddForm(false);
                setEditId(null);
              }}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition ${
                activeTab === "receptionists"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Receptionists
            </button>
            <button
              onClick={() => {
                setActiveTab("patients");
                setShowAddForm(false);
                setEditId(null);
              }}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition ${
                activeTab === "patients"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Patients
            </button>
          </div>
        </div>

        {/* Add/Edit Forms Section - Premium Modal Dialog Overlay */}
        {showAddForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-fadeIn">
            <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 p-8 max-w-3xl w-full my-8 relative max-h-[90vh] overflow-y-auto">
              {/* Close Modal Button */}
              <button
                onClick={handleFormToggleClick}
                className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-2.5 rounded-full transition cursor-pointer font-bold text-xs"
              >
                ✕
              </button>

              {activeTab === "doctors" && (
                <div className="animate-fadeIn">
                  <h2 className="text-2xl font-bold text-indigo-600 mb-6 text-center">
                    {editId
                      ? "✏️ Edit Doctor Profile"
                      : "🩺 Add New Doctor Profile"}
                  </h2>
                  <form onSubmit={handleDoctorSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={doctorForm.name}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              name: e.target.value,
                            })
                          }
                          placeholder="Dr. Kakashi Hatake"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Email
                        </label>
                        <input
                          type="email"
                          value={doctorForm.email}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              email: e.target.value,
                            })
                          }
                          placeholder="kakashi@leaf.com"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Specialization
                        </label>
                        <input
                          type="text"
                          value={doctorForm.specialization}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              specialization: e.target.value,
                            })
                          }
                          placeholder="Cardiology, etc."
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Age
                        </label>
                        <input
                          type="number"
                          value={doctorForm.age}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              age: e.target.value,
                            })
                          }
                          placeholder="35"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Gender
                        </label>
                        <select
                          value={doctorForm.gender}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              gender: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Experience (Yrs)
                        </label>
                        <input
                          type="number"
                          value={doctorForm.experience}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              experience: e.target.value,
                            })
                          }
                          placeholder="10"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Salary ($)
                        </label>
                        <input
                          type="number"
                          value={doctorForm.salary}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              salary: e.target.value,
                            })
                          }
                          placeholder="120000"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Qualification
                        </label>
                        <input
                          type="text"
                          value={doctorForm.qualification}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              qualification: e.target.value,
                            })
                          }
                          placeholder="MD, Ph.D"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={doctorForm.phone}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              phone: e.target.value,
                            })
                          }
                          placeholder="Phone"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Address
                        </label>
                        <input
                          type="text"
                          value={doctorForm.address}
                          onChange={(e) =>
                            setDoctorForm({
                              ...doctorForm,
                              address: e.target.value,
                            })
                          }
                          placeholder="Address details"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition"
                    >
                      {editId
                        ? "💾 Save Updates via PUT API"
                        : "🩺 Register Doctor"}
                    </button>
                  </form>
                </div>
              )}

              {activeTab === "receptionists" && (
                <div className="animate-fadeIn">
                  <h2 className="text-2xl font-bold text-indigo-600 mb-6 text-center">
                    {editId
                      ? "✏️ Edit Receptionist Profile"
                      : "📋 Add New Receptionist Profile"}
                  </h2>
                  <form
                    onSubmit={handleReceptionistSubmit}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={receptionistForm.name}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              name: e.target.value,
                            })
                          }
                          placeholder="Shizune Kato"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Email
                        </label>
                        <input
                          type="email"
                          value={receptionistForm.email}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              email: e.target.value,
                            })
                          }
                          placeholder="shizune@leaf.com"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Shift
                        </label>
                        <select
                          value={receptionistForm.shift}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              shift: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        >
                          <option value="Morning">Morning</option>
                          <option value="Evening">Evening</option>
                          <option value="Night">Night</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Age
                        </label>
                        <input
                          type="number"
                          value={receptionistForm.age}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              age: e.target.value,
                            })
                          }
                          placeholder="26"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Gender
                        </label>
                        <select
                          value={receptionistForm.gender}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              gender: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Salary ($)
                        </label>
                        <input
                          type="number"
                          value={receptionistForm.salary}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              salary: e.target.value,
                            })
                          }
                          placeholder="50000"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={receptionistForm.phone}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              phone: e.target.value,
                            })
                          }
                          placeholder="Phone number"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Address
                        </label>
                        <input
                          type="text"
                          value={receptionistForm.address}
                          onChange={(e) =>
                            setReceptionistForm({
                              ...receptionistForm,
                              address: e.target.value,
                            })
                          }
                          placeholder="Address details"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition"
                    >
                      {editId
                        ? "💾 Save Updates via PUT API"
                        : "📋 Register Receptionist"}
                    </button>
                  </form>
                </div>
              )}

              {activeTab === "patients" && (
                <div className="animate-fadeIn">
                  <h2 className="text-2xl font-bold text-indigo-600 mb-6 text-center">
                    {editId
                      ? "✏️ Edit Patient Record"
                      : "🤕 Register New Clinic Patient"}
                  </h2>
                  <form onSubmit={handlePatientSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={patientForm.name}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              name: e.target.value,
                            })
                          }
                          placeholder="Uchiha Sasuke"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Age
                        </label>
                        <input
                          type="number"
                          value={patientForm.age}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              age: e.target.value,
                            })
                          }
                          placeholder="24"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Gender
                        </label>
                        <select
                          value={patientForm.gender}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              gender: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Blood Group
                        </label>
                        <select
                          value={patientForm.bloodGroup}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              bloodGroup: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        >
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Treatment Status
                        </label>
                        <select
                          value={patientForm.status}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              status: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Under Treatment">
                            Under Treatment
                          </option>
                          <option value="Recovered">Recovered</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={patientForm.phone}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              phone: e.target.value,
                            })
                          }
                          placeholder="Phone number"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Email
                        </label>
                        <input
                          type="email"
                          value={patientForm.email}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              email: e.target.value,
                            })
                          }
                          placeholder="sasuke@leaf.com"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Assign Consulting Doctor
                        </label>
                        <select
                          value={patientForm.doctor}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              doctor: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        >
                          <option value="">Select Doctor</option>
                          {doctors.map((d) => (
                            <option key={d._id} value={d._id}>
                              {d.name} ({d.specialization})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">
                          Emergency Contact
                        </label>
                        <input
                          type="text"
                          value={patientForm.emergencyContact}
                          onChange={(e) =>
                            setPatientForm({
                              ...patientForm,
                              emergencyContact: e.target.value,
                            })
                          }
                          placeholder="Emergency Phone"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Disease Details
                      </label>
                      <input
                        type="text"
                        value={patientForm.disease}
                        onChange={(e) =>
                          setPatientForm({
                            ...patientForm,
                            disease: e.target.value,
                          })
                        }
                        placeholder="Enter disease description"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                        required
                      />
                    </div>

                    <div>
                      <label className="block mb-2 font-medium text-gray-700">
                        Address
                      </label>
                      <textarea
                        value={patientForm.address}
                        onChange={(e) =>
                          setPatientForm({
                            ...patientForm,
                            address: e.target.value,
                          })
                        }
                        placeholder="Full home address details"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition h-20 resize-none"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="admin_admitted"
                        checked={patientForm.admitted}
                        onChange={(e) =>
                          setPatientForm({
                            ...patientForm,
                            admitted: e.target.checked,
                          })
                        }
                        className="w-5 h-5 rounded text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <label
                        htmlFor="admin_admitted"
                        className="font-semibold text-gray-700 select-none"
                      >
                        Admit patient directly to clinical ward
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition"
                    >
                      {editId
                        ? "💾 Save Updates via PUT API"
                        : "🤕 Register & Admit Patient"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Data Directory Layouts */}
        {activeTab === "doctors" && (
          <div className="bg-white rounded-3xl shadow-xl border border-white p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-indigo-600 mb-6">
              Medical Doctor Registry
            </h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 mt-4">Syncing doctor rosters...</p>
              </div>
            ) : doctors.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No doctors registered currently.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-semibold text-sm">
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Specialization / Qualifications</th>
                      <th className="pb-4">Experience</th>
                      <th className="pb-4">Salary ($)</th>
                      <th className="pb-4">Contact</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700 text-sm">
                    {doctors.map((doc) => (
                      <tr
                        key={doc._id}
                        className="hover:bg-gray-50/50 transition"
                      >
                        <td className="py-4 font-bold text-gray-900">
                          {doc.name}
                        </td>
                        <td className="py-4">
                          <span className="font-semibold text-indigo-600">
                            {doc.specialization}
                          </span>
                          <br />
                          <span className="text-xs text-gray-400">
                            {doc.qualification}
                          </span>
                        </td>
                        <td className="py-4">{doc.experience} Years</td>
                        <td className="py-4 font-semibold text-green-600">
                          ${doc.salary?.toLocaleString()}
                        </td>
                        <td className="py-4 text-xs text-gray-500">
                          {doc.phone}
                          <br />
                          {doc.email}
                        </td>
                        <td className="py-4 text-right flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditDoctorClick(doc)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg font-bold transition text-xs cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteDoctor(doc._id)}
                            className="bg-red-50 hover:bg-red-100 text-red-500 px-3 py-1.5 rounded-lg font-bold transition text-xs cursor-pointer"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "receptionists" && (
          <div className="bg-white rounded-3xl shadow-xl border border-white p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-indigo-600 mb-6">
              Staff Receptionist Registry
            </h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 mt-4">Syncing staff rosters...</p>
              </div>
            ) : receptionists.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No receptionists registered currently.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-semibold text-sm">
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Assigned Shift</th>
                      <th className="pb-4">Phone / Email</th>
                      <th className="pb-4">Monthly Salary ($)</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700 text-sm">
                    {receptionists.map((rec) => (
                      <tr
                        key={rec._id}
                        className="hover:bg-gray-50/50 transition"
                      >
                        <td className="py-4 font-bold text-gray-900">
                          {rec.name}
                        </td>
                        <td className="py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              rec.shift === "Morning"
                                ? "bg-amber-100 text-amber-700"
                                : rec.shift === "Evening"
                                  ? "bg-indigo-100 text-indigo-700"
                                  : "bg-purple-100 text-purple-700"
                            }`}
                          >
                            {rec.shift} Shift
                          </span>
                        </td>
                        <td className="py-4 text-xs text-gray-500">
                          {rec.phone}
                          <br />
                          {rec.email}
                        </td>
                        <td className="py-4 font-semibold text-green-600">
                          ${rec.salary?.toLocaleString()}
                        </td>
                        <td className="py-4 text-right flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditReceptionistClick(rec)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg font-bold transition text-xs cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteReceptionist(rec._id)}
                            className="bg-red-50 hover:bg-red-100 text-red-500 px-3 py-1.5 rounded-lg font-bold transition text-xs cursor-pointer"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "patients" && (
          <div className="bg-white rounded-3xl shadow-xl border border-white p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-indigo-600 mb-6">
              Patient Flow Registry
            </h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 mt-4">
                  Syncing patients registry...
                </p>
              </div>
            ) : patients.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No patient logs detected.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-semibold text-sm">
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Age / Gender</th>
                      <th className="pb-4">Disease / Diagnosis</th>
                      <th className="pb-4">Admitted</th>
                      <th className="pb-4">Treatment Status</th>
                      <th className="pb-4">Phone / Contact</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700 text-sm">
                    {patients.map((pat) => (
                      <tr
                        key={pat._id}
                        className="hover:bg-gray-50/50 transition"
                      >
                        <td className="py-4 font-bold text-gray-900">
                          {pat.name}
                        </td>
                        <td className="py-4">
                          {pat.age} Yrs ({pat.gender})<br />
                          <span className="text-xs bg-red-50 text-red-600 font-bold px-1.5 py-0.5 rounded">
                            {pat.bloodGroup}
                          </span>
                        </td>
                        <td className="py-4 text-indigo-600 font-semibold">
                          {pat.disease}
                        </td>
                        <td className="py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              pat.admitted
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {pat.admitted ? "Admitted" : "Outpatient"}
                          </span>
                        </td>
                        <td className="py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              pat.status === "Recovered"
                                ? "bg-green-100 text-green-700"
                                : pat.status === "Under Treatment"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {pat.status}
                          </span>
                        </td>
                        <td className="py-4 text-xs text-gray-500">
                          {pat.phone}
                          <br />
                          {pat.email}
                        </td>
                        <td className="py-4 text-right flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditPatientClick(pat)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg font-bold transition text-xs cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeletePatient(pat._id)}
                            className="bg-red-50 hover:bg-red-100 text-red-500 px-3 py-1.5 rounded-lg font-bold transition text-xs cursor-pointer"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
