const express = require("express");
const {
  createWard,
  getAllWards,
} = require("../controllers/wardController");

const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("ADMIN"),
  createWard
);

router.get(
  "/",
  protect,
  getAllWards
);

module.exports = router;