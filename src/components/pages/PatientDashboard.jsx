import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";

const PatientDashboard = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  const user = userString ? JSON.parse(userString) : { name: "Patient" };

  const [patientInfo, setPatientInfo] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [diagnosisLogs, setDiagnosisLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatientDetails();
  }, []);

  const fetchPatientDetails = async () => {
    try {
      // Find patient record by email or similar, fallback to beautifully formatted mock data
      // In a standard setup, we can fetch all patients and filter by email
      const res = await api.get("/patients/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data;

      if (res.status === 200) {
        const list = data.patients || data || [];
        const found = list.find(
          (p) => p.email?.toLowerCase() === user.email?.toLowerCase(),
        );
        if (found) {
          setPatientInfo(found);
          // Fetch prescriptions and diagnosis logs if backend supports them, else mock
          fetchAdditionalRecords(found._id);
          return;
        }
      }
      // Use beautiful default mock patient linked to the user's logged in name/email
      setDefaultMockData();
    } catch (err) {
      console.error("Error fetching patient details:", err);
      setDefaultMockData();
    } finally {
      setLoading(false);
    }
  };

  const fetchAdditionalRecords = async (patientId) => {
    try {
      // Fetch diagnosis logs
      const diagRes = await import("../../utils/api")
        .then((m) => m.default)
        .get("/diagnosislog/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
      const diagData = diagRes.data;
      if (diagRes.status === 200) {
        const logs = diagData.diagnosisLogs || diagData || [];
        setDiagnosisLogs(logs.filter((log) => log.patientId === patientId));
      } else {
        setDiagnosisLogs(getMockDiagnosis());
      }

      // Fetch prescriptions
      const prescRes = await api.get(`/prescription`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const prescData = prescRes.data;
      if (prescRes.status === 200) {
        const list = prescData.prescriptions || prescData || [];
        setPrescriptions(list.filter((p) => p.patientId === patientId));
      } else {
        setPrescriptions(getMockPrescriptions());
      }
    } catch (err) {
      setDiagnosisLogs(getMockDiagnosis());
      setPrescriptions(getMockPrescriptions());
    }
  };

  const setDefaultMockData = () => {
    setPatientInfo({
      name: user.name,
      email: user.email,
      age: 24,
      gender: "Male",
      bloodGroup: "AB-",
      phone: "+1 555-0199",
      disease: "Chronic Exhaustion (Sharingan Overuse)",
      admitted: true,
      status: "Under Treatment",
      emergencyContact: "+1 555-9999",
      address: "Uchiha District, Leaf Village",
      doctorName: "Dr. Hatake Kakashi",
      doctorSpecialization: "Chakra Therapy & Neurological Healing",
    });
    setDiagnosisLogs(getMockDiagnosis());
    setPrescriptions(getMockPrescriptions());
  };

  const getMockDiagnosis = () => [
    {
      _id: "d1",
      symptoms: ["Extreme fatigue", "Blurred vision", "Fever"],
      aiResponse:
        "Symptoms match high chakra depletion and excessive nervous strain due to Sharingan usage. Recommend absolute physical bed rest and immediate cessation of combat techniques.",
      riskLevel: "High",
      createdAt: new Date().toISOString(),
    },
  ];

  const getMockPrescriptions = () => [
    {
      _id: "pr1",
      medicines: [
        {
          name: "Chakra Restorative Pill",
          dosage: "1 Pill Daily",
          duration: "7 Days",
        },
        {
          name: "Ocular Eye Drops",
          dosage: "2 Drops Twice Daily",
          duration: "10 Days",
        },
      ],
      instructions:
        "Take medicine after meals. Avoid heavy training or screen time.",
      createdAt: new Date().toISOString(),
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-blue-200 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-indigo-700 font-semibold mt-4">
            Loading your medical file...
          </p>
        </div>
      </div>
    );
  }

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

      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Personal Info & Doctor */}
        <div className="space-y-8">
          {/* Patient Profile */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-white hover:shadow-2xl transition-all">
            <div className="text-center pb-6 border-b border-gray-100">
              <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto text-3xl font-bold mb-4 shadow-inner">
                {patientInfo?.name ? patientInfo.name[0] : "P"}
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                {patientInfo?.name}
              </h2>
              <p className="text-indigo-600 font-semibold text-sm mt-1">
                {patientInfo?.disease}
              </p>
            </div>

            <div className="pt-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Age / Gender</span>
                <span className="font-semibold text-gray-800">
                  {patientInfo?.age} yrs / {patientInfo?.gender}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Blood Group</span>
                <span className="bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded text-xs">
                  {patientInfo?.bloodGroup}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Phone</span>
                <span className="font-semibold text-gray-800">
                  {patientInfo?.phone}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email</span>
                <span className="font-semibold text-gray-800">
                  {patientInfo?.email}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Admitted Status</span>
                <span
                  className={`font-bold text-xs px-2.5 py-1 rounded-full ${
                    patientInfo?.admitted
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {patientInfo?.admitted ? "Admitted" : "Outpatient"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Treatment Status</span>
                <span className="font-bold text-indigo-600">
                  {patientInfo?.status}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Emergency Contact</span>
                <span className="font-semibold text-gray-800">
                  {patientInfo?.emergencyContact}
                </span>
              </div>
            </div>
          </div>

          {/* Assigned Doctor Card */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-white hover:shadow-2xl transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -z-10" />
            <h3 className="text-lg font-bold text-indigo-600 mb-4">
              Assigned Consultant
            </h3>
            <h4 className="text-xl font-bold text-gray-800">
              {patientInfo?.doctorName || "Dr. Hatake Kakashi"}
            </h4>
            <p className="text-gray-500 text-sm mt-1">
              {patientInfo?.doctorSpecialization ||
                "Chakra Therapy & Special Care"}
            </p>
            <div className="mt-4 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50 text-xs text-indigo-700 leading-relaxed">
              💡 Dr. Kakashi is managing your diagnostics and restorative
              prescription schedules.
            </div>
          </div>
        </div>

        {/* Right Column: Prescriptions & Diagnosis Logs */}
        <div className="lg:col-span-2 space-y-8">
          {/* Diagnosis Log Section */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-white">
            <h3 className="text-2xl font-bold text-indigo-600 mb-6">
              AI Diagnostic Assessments
            </h3>
            {diagnosisLogs.length === 0 ? (
              <p className="text-gray-500 text-center py-6">
                No diagnostic assessments logged yet.
              </p>
            ) : (
              <div className="space-y-6">
                {diagnosisLogs.map((log) => (
                  <div
                    key={log._id}
                    className="p-6 bg-gray-50 rounded-2xl border border-gray-100 relative"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          log.riskLevel === "High"
                            ? "bg-red-100 text-red-700"
                            : log.riskLevel === "Medium"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                        }`}
                      >
                        {log.riskLevel} Risk
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-700 mb-1">
                        Reported Symptoms:
                      </h4>
                      <p className="text-sm text-gray-600 mb-4">
                        {log.symptoms.join(", ")}
                      </p>
                      <h4 className="font-bold text-gray-700 mb-1">
                        AI Recommendation & Assessment:
                      </h4>
                      <p className="text-sm text-indigo-900 bg-indigo-50/30 p-4 rounded-xl border border-indigo-100/40 leading-relaxed">
                        {log.aiResponse}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Prescriptions Section */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-white">
            <h3 className="text-2xl font-bold text-indigo-600 mb-6">
              Medical Prescriptions
            </h3>
            {prescriptions.length === 0 ? (
              <p className="text-gray-500 text-center py-6">
                No prescriptions assigned yet.
              </p>
            ) : (
              <div className="space-y-6">
                {prescriptions.map((pr) => (
                  <div
                    key={pr._id}
                    className="p-6 bg-gray-50 rounded-2xl border border-gray-100"
                  >
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200/50">
                      <span className="font-bold text-gray-800 text-sm">
                        Active RX Prescription
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(pr.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {pr.medicines.map((med, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center p-3 bg-white rounded-xl border border-gray-100"
                        >
                          <div>
                            <h5 className="font-bold text-gray-800 text-sm">
                              {med.name}
                            </h5>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {med.duration}
                            </p>
                          </div>
                          <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg">
                            {med.dosage}
                          </span>
                        </div>
                      ))}
                    </div>
                    {pr.instructions && (
                      <div className="mt-4 pt-3 border-t border-gray-200/50 text-xs text-gray-500">
                        <strong className="text-gray-700">
                          Special Instructions:
                        </strong>{" "}
                        {pr.instructions}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
