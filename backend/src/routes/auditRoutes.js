const express = require("express");
const { getAuditLogs } = require("../controllers/auditController");
const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get(
  "/",
  protect,
  authorizeRoles("ADMIN", "BED_COORDINATOR"),
  getAuditLogs
);

module.exports = router;