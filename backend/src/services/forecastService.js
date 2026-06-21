const axios = require("axios");

exports.getOccupancyForecast = async (stats) => {
  const response = await axios.post(
    "http://localhost:8000/forecast-occupancy",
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