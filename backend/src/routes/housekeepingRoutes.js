const express = require("express");

const {
  getHousekeepingAlerts,
  markCleaningInProgress,
  markBedCleaned,
} = require("../controllers/housekeepingController");

const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get(
  "/alerts",
  protect,
  authorizeRoles("ADMIN", "HOUSEKEEPING"),
  getHousekeepingAlerts
);

router.put(
  "/beds/:bedId/cleaning-progress",
  protect,
  authorizeRoles("ADMIN", "HOUSEKEEPING"),
  markCleaningInProgress
);

router.put(
  "/beds/:bedId/cleaned",
  protect,
  authorizeRoles("ADMIN", "HOUSEKEEPING"),
  markBedCleaned
);

module.exports = router;