const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getOccupancyForecast,
} = require("../controllers/analyticsController");

router.get("/dashboard", getDashboardStats);
router.get("/forecast", getOccupancyForecast);

module.exports = router;