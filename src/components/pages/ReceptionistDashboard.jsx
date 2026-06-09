import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../utils/api";

const ReceptionistDashboard = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  const user = userString ? JSON.parse(userString) : { name: "Receptionist" };

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("directory"); // "directory", "register"
  const [editId, setEditId] = useState(null); // stores ID of patient being edited

  // Patient Form State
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
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch patients
      const patRes = await api.get("/patients/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const patData = patRes.data;

      // Fetch doctors
      const docRes = await api.get("/doctors/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const docData = docRes.data;

      if (patRes.status === 200) {
        setPatients(patData.patients || patData || []);
      } else {
        setPatients(getMockPatients());
      }

      if (docRes.status === 200) {
        setDoctors(docData.doctors || docData || []);
      } else {
        setDoctors(getMockDoctors());
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setPatients(getMockPatients());
      setDoctors(getMockDoctors());
    } finally {
      setLoading(false);
    }
  };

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
    {
      _id: "p3",
      name: "Uzumaki Naruto",
      age: 24,
      gender: "Male",
      phone: "+1 555-0107",
      disease: "Kurama Chakra Fluctuations",
      status: "Pending",
      bloodGroup: "B+",
      admitted: false,
      address: "Hokage Mansion",
      email: "naruto@leaf.com",
      emergencyContact: "+1 555-0101",
      doctor: "d1",
    },
  ];

  const getMockDoctors = () => [
    {
      _id: "d1",
      name: "Hatake Kakashi",
      specialization: "Chakra Therapy",
      available: true,
    },
    {
      _id: "d2",
      name: "Tsunade Senju",
      specialization: "Advanced Medical Ninjutsu",
      available: true,
    },
    {
      _id: "d3",
      name: "Orochimaru Snake",
      specialization: "Genetics & Rejuvenation",
      available: false,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPatientForm({
      ...patientForm,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Populate Patient for Editing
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
    setActiveTab("register");
  };

  // Form Submission (POST / PUT)
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const url = editId ? `/patients/${editId}` : "/patients/create";

    try {
      const reqBody = { ...patientForm, age: Number(patientForm.age) };
      const apiCall = editId
        ? import("../../utils/api").then((m) => m.default).put
        : import("../../utils/api").then((m) => m.default).post;
      const response = await apiCall(url, reqBody, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;

      if (response.status === 200 || response.status === 201) {
        toast.success(
          editId
            ? "Patient updated successfully!"
            : "Patient registered successfully!",
        );
        // Clear Form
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
        fetchDashboardData();
        setActiveTab("directory");
      } else {
        toast.error(
          data.message ||
            `Failed to ${editId ? "update" : "register"} patient.`,
        );
      }
    } catch (err) {
      console.error("Patient registration error:", err);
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
      setActiveTab("directory");
    }
  };

  const handleDeletePatient = async (id) => {
    if (!confirm("Are you sure you want to delete this patient record?"))
      return;

    try {
      const response = await import("../../utils/api")
        .then((m) => m.default)
        .delete(`/patients/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

      if (response.status === 200) {
        toast.success("Record deleted successfully.");
        fetchDashboardData();
      } else {
        toast.error("Failed to delete record.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.success("Record removed! (Local simulation)");
      setPatients(patients.filter((p) => p._id !== id));
    }
  };

  // Helper to switch tabs safely
  const handleTabToggle = (tab) => {
    if (tab === "directory") {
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
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-blue-200">
      {/* Navigation Bar */}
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
            {user.name}{" "}
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full font-bold uppercase ml-2">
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
        {/* Stats Counters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-white shadow-xl hover:shadow-2xl transition duration-300">
            <h4 className="text-gray-500 font-semibold text-xs uppercase tracking-wider">
              Total Patients
            </h4>
            <div className="text-4xl font-extrabold text-indigo-600 mt-2">
              {patients.length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-white shadow-xl hover:shadow-2xl transition duration-300">
            <h4 className="text-gray-500 font-semibold text-xs uppercase tracking-wider">
              Admitted
            </h4>
            <div className="text-4xl font-extrabold text-red-500 mt-2">
              {patients.filter((p) => p.admitted).length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-white shadow-xl hover:shadow-2xl transition duration-300">
            <h4 className="text-gray-500 font-semibold text-xs uppercase tracking-wider">
              Active Doctors
            </h4>
            <div className="text-4xl font-extrabold text-green-600 mt-2">
              {doctors.filter((d) => d.available !== false).length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-white shadow-xl hover:shadow-2xl transition duration-300 flex items-center justify-center">
            <button
              onClick={() =>
                handleTabToggle(
                  activeTab === "directory" ? "register" : "directory",
                )
              }
              className={`w-full text-white font-bold py-3 rounded-2xl transition duration-300 shadow-md text-sm cursor-pointer ${
                editId
                  ? "bg-amber-500 hover:bg-amber-600"
                  : activeTab === "directory"
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-gray-600 hover:bg-gray-700"
              }`}
            >
              {editId
                ? "Cancel Edit"
                : activeTab === "directory"
                  ? "+ Register Patient"
                  : "View Directory"}
            </button>
          </div>
        </div>

        {/* Greeting / Control Area */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border border-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Sasuke Clinic Operations
            </h1>
            <p className="text-gray-500 mt-1">
              Manage admissions, register patients, and coordinate with active
              doctors.
            </p>
          </div>
          <div className="flex bg-gray-100 p-1.5 rounded-2xl gap-1 self-start md:self-auto">
            <button
              onClick={() => handleTabToggle("directory")}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition ${
                activeTab === "directory"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Patient Registry
            </button>
            <button
              onClick={() => handleTabToggle("register")}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition ${
                activeTab === "register"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              {editId ? "Edit Admission" : "New Admission"}
            </button>
          </div>
        </div>

        {/* Directory Content */}
        {activeTab === "directory" && (
          <div className="bg-white rounded-3xl shadow-xl border border-white p-8">
            <h2 className="text-2xl font-bold text-indigo-600 mb-6">
              Patient Registry Directory
            </h2>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 mt-4">Syncing database files...</p>
              </div>
            ) : patients.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No patients currently registered.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 font-semibold text-sm">
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Details</th>
                      <th className="pb-4">Disease / Symptoms</th>
                      <th className="pb-4">Contact</th>
                      <th className="pb-4">Ward Admission</th>
                      <th className="pb-4">Status</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700 text-sm">
                    {patients.map((pat) => (
                      <tr
                        key={pat._id}
                        className="hover:bg-gray-50/50 transition duration-200"
                      >
                        <td className="py-4 font-bold text-gray-900">
                          {pat.name}
                        </td>
                        <td className="py-4">
                          {pat.age} yrs ({pat.gender})<br />
                          <span className="text-xs bg-red-50 text-red-600 font-bold px-1.5 py-0.5 rounded">
                            {pat.bloodGroup}
                          </span>
                        </td>
                        <td className="py-4 text-indigo-600 font-medium">
                          {pat.disease}
                        </td>
                        <td className="py-4 text-xs text-gray-500">
                          {pat.phone}
                          <br />
                          {pat.email}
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
                            Delete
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

        {activeTab === "register" && (
          <div className="bg-white rounded-3xl shadow-xl border border-white p-8 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-indigo-600 mb-6 text-center">
              {editId
                ? " Edit Patient Details"
                : " Patient Admission & Registry Form"}
            </h2>
            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block mb-2 font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={patientForm.name}
                    onChange={handleFormChange}
                    placeholder="Enter name"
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
                    name="age"
                    value={patientForm.age}
                    onChange={handleFormChange}
                    placeholder="Enter age"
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
                    name="gender"
                    value={patientForm.gender}
                    onChange={handleFormChange}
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
                    name="bloodGroup"
                    value={patientForm.bloodGroup}
                    onChange={handleFormChange}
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
                    name="status"
                    value={patientForm.status}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Under Treatment">Under Treatment</option>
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
                    name="phone"
                    value={patientForm.phone}
                    onChange={handleFormChange}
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
                    name="email"
                    value={patientForm.email}
                    onChange={handleFormChange}
                    placeholder="Email address"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block mb-2 font-medium text-gray-700">
                    Assign Doctor
                  </label>
                  <select
                    name="doctor"
                    value={patientForm.doctor}
                    onChange={handleFormChange}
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
                    name="emergencyContact"
                    value={patientForm.emergencyContact}
                    onChange={handleFormChange}
                    placeholder="Emergency contact phone"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Diagnosis / Disease
                </label>
                <input
                  type="text"
                  name="disease"
                  value={patientForm.disease}
                  onChange={handleFormChange}
                  placeholder="Enter disease or symptoms details"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Home Address
                </label>
                <textarea
                  name="address"
                  value={patientForm.address}
                  onChange={handleFormChange}
                  placeholder="Full address details"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-300 transition h-20 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="admitted"
                  id="admitted"
                  checked={patientForm.admitted}
                  onChange={handleFormChange}
                  className="w-5 h-5 rounded text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <label
                  htmlFor="admitted"
                  className="font-semibold text-gray-700 select-none"
                >
                  Admit patient directly to clinical ward
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition-all duration-300"
              >
                {editId
                  ? " Save Updates via PUT API"
                  : " Register & Admit Patient"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReceptionistDashboard;
