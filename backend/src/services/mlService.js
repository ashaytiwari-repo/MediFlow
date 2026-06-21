const axios = require("axios");
const ML_URL =
  process.env.ML_SERVICE_URL || "http://localhost:8000";

exports.predictDischarge = async (patient) => {
  const response = await axios.post(
    `${ML_URL}/predict-discharge`,
    {
      age: Number(patient.age),
      gender: patient.gender || "Other",
      diagnosis: patient.diagnosis || "",
      expectedStay: Number(patient.expectedStay || 3),
    }
  );

  return response.data;
};