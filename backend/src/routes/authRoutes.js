const express = require("express");

const {
  register,
  login,
  changePassword,
} = require("../controllers/authController");

const authMiddleware = require("../middlewares/authMiddleware");

const {
  loginLimiter,
  registerLimiter,
  passwordLimiter,
} = require("../middlewares/rateLimitMiddleware");

const router = express.Router();

router.post("/register", registerLimiter, register);

router.post("/login", loginLimiter, login);

router.put(
  "/change-password",
  authMiddleware,
  passwordLimiter,
  changePassword
);

module.exports = router;