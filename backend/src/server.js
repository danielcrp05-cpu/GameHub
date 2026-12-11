require("dotenv").config();

// Recusa subir com uma chave ausente, curta ou copiada do .env.example:
// com uma chave conhecida, qualquer pessoa poderia forjar tokens de login.
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.startsWith("troque-")) {
  console.error(
    "JWT_SECRET ausente ou fraco. Defina no .env uma chave de pelo menos 32 caracteres."
  );
  process.exit(1);
}

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const gameRoutes = require("./routes/gameRoutes");
const ratingRoutes = require("./routes/ratingRoutes");
const userRoutes = require("./routes/userRoutes");
const errorMiddleware = require("./middlewares/errorMiddleware");
const authMiddleware = require("./middlewares/authMiddleware");
const helmet = require("helmet");

const app = express();
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);


const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({ message: "GameHub API funcionando." });
});


app.get("/api/dashboard", authMiddleware, (req, res) => {
  res.json({
    message: "Bem-vindo ao dashboard do GameHub!",
    user: {
      id: req.user.id,
      email: req.user.email,
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/users", userRoutes);

app.use(errorMiddleware);

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB conectado.");

    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Erro ao conectar ao MongoDB:", error.message);
    process.exit(1);
  }
};

startServer();