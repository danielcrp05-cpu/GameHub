const express = require("express");

const {
  getMe,
  updateMe,
  getProfile,
  getUserGames,
  followUser,
  unfollowUser,
  searchUsers,
  uploadAvatar,
  getAvatar,
} = require("../controllers/userController");

const authMiddleware = require("../middlewares/authMiddleware");
const uploadMiddleware = require("../middlewares/uploadMiddleware");

const router = express.Router();

// Visualização pública da foto de perfil
router.get("/:id/avatar", getAvatar);

// Rotas protegidas por JWT
router.use(authMiddleware);

router.get("/search", searchUsers);
router.get("/me", getMe);
router.put("/me", updateMe);

// Upload da foto
router.post("/me/avatar", uploadMiddleware, uploadAvatar);

router.get("/:id", getProfile);
router.get("/:id/games", getUserGames);
router.post("/:id/follow", followUser);
router.delete("/:id/follow", unfollowUser);

module.exports = router;