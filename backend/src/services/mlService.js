const axios = require("axios");

exports.predictDischarge = async (patient) => {
  const response = await axios.post(
    "http://localhost:8000/predict-discharge",
    {
      age: Number(patient.age),
      gender: patient.gender || "Other",
      diagnosis: patient.diagnosis || "",
      expectedStay: Number(patient.expectedStay || 3),
    }
  );

  return response.data;
};