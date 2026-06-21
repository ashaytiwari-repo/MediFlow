const axios = require("axios");

const ML_URL =
  process.env.ML_SERVICE_URL || "http://localhost:8000";

exports.getOccupancyForecast = async (stats) => {
  const response = await axios.post(
    `${ML_URL}/forecast-occupancy`,
    {
      totalBeds: stats.totalBeds,
      occupiedBeds: stats.occupiedBeds,
      dischargePendingBeds: stats.dischargePendingBeds,
      cleaningRequiredBeds: stats.cleaningRequiredBeds,
      activePatients: stats.activePatients,
    }
  );

  return response.data;
};