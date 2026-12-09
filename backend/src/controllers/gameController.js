const Game = require("../models/Game");

const createGame = async (req, res, next) => {
  try {
    const {
      title,
      description,
      genre,
      platform,
      releaseYear,
      rating,
      status,
      image,
      rawgId,
      rawgSlug,
    } = req.body;

    const game = await Game.create({
      title,
      description,
      genre,
      platform,
      releaseYear,
      rating,
      status,
      image,
      rawgId,
      rawgSlug,
      owner: req.user.id,
    });

    res.status(201).json(game);

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Este jogo já está na sua biblioteca.",
      });
    }

    next(error);
  }
};

const getGames = async (req, res, next) => {
  try {
    const games = await Game.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.json(games);
  } catch (error) {
    next(error);
  }
};

const getGameById = async (req, res, next) => {
  try {
    const game = await Game.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!game) {
      return res.status(404).json({ message: "Jogo não encontrado." });
    }

    res.json(game);
  } catch (error) {
    next(error);
  }
};


const updateGame = async (req, res, next) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "genre",
      "platform",
      "releaseYear",
      "rating",
      "status",
      "rawgId",
      "rawgSlug",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Envie pelo menos um campo válido para atualizar.",
      });
    }

    const game = await Game.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!game) {
      return res.status(404).json({
        message: "Jogo não encontrado.",
      });
    }

    res.json(game);
  } catch (error) {
    next(error);
  }
};

const deleteGame = async (req, res, next) => {
  try {
    const game = await Game.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!game) {
      return res.status(404).json({ message: "Jogo não encontrado." });
    }

    res.json({ message: "Jogo excluído com sucesso." });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createGame,
  getGames,
  getGameById,
  updateGame,
  deleteGame,
};
