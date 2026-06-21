const express = require("express");
const {
  admitPatient,
  markDischargePending,
  dischargePatient,
} = require("../controllers/patientController");

const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();
const { getAllPatients } = require("../controllers/patientController");

router.post(
  "/admit",
  protect,
  authorizeRoles("ADMIN", "NURSE", "BED_COORDINATOR"),
  admitPatient
);

router.put(
  "/:patientId/discharge-pending",
  protect,
  authorizeRoles("ADMIN", "NURSE", "BED_COORDINATOR"),
  markDischargePending
);

router.put(
  "/:patientId/discharge",
  protect,
  authorizeRoles("ADMIN", "NURSE", "BED_COORDINATOR"),
  dischargePatient
);

router.get("/", protect, getAllPatients);
module.exports = router;