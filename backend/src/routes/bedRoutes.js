const express = require("express");
const {
  createBed,
  getAllBeds,
  updateBedStatus,
} = require("../controllers/bedController");

const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("ADMIN", "BED_COORDINATOR"),
  createBed
);

router.get("/", protect, getAllBeds);

router.put(
  "/:bedId/status",
  protect,
  authorizeRoles("ADMIN", "NURSE", "BED_COORDINATOR", "HOUSEKEEPING"),
  updateBedStatus
);

module.exports = router;