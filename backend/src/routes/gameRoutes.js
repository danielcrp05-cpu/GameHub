
const express = require("express");

const {
  createGame,
  getGames,
  getGameById,
  updateGame,
  deleteGame,
} = require("../controllers/gameController");

// 1. Substituímos as funções da RAWG pelas novas funções da IGDB
const { searchIgdbGames, exploreIgdbGames } = require("../controllers/igdbController");
const authMiddleware = require("../middlewares/authMiddleware");
const validateGame = require("../middlewares/validateGame");
const {
  catalogLimiter,
} = require("../middlewares/rateLimitMiddleware");
const mongoose = require("mongoose");

const router = express.Router();

router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      message: "Identificador do jogo inválido.",
    });
  }

  next();
}); 

router.use(authMiddleware);

// Estas rotas consultam a IGDB, que tem cota por chave: limitamos por usuário.
router.get("/search", catalogLimiter, searchIgdbGames);
router.get("/explore", catalogLimiter, exploreIgdbGames);

router.post("/", validateGame, createGame);
router.get("/", getGames);
router.get("/:id", getGameById);
router.put("/:id",validateGame, updateGame);
router.patch("/:id", validateGame, updateGame);
router.delete("/:id", deleteGame);

module.exports = router;