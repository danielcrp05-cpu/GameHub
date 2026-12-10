const platforms = [
  "PC",
  "PlayStation",
  "Xbox",
  "Nintendo Switch",
  "Mobile",
  "Outro",
];

const statuses = [
  "Quero jogar",
  "Jogando",
  "Finalizado",
  "Abandonado",
];

const allowedFields = [
  "title",
  "description",
  "genre",
  "platform",
  "releaseYear",
  "rating",
  "status",
  "image",
  "rawgId",
  "rawgSlug",
];

const isValidText = (value, min, max) =>
  typeof value === "string" &&
  value.trim().length >= min &&
  value.trim().length <= max;

const isValidImage = (value) => {
  if (typeof value !== "string" || value.length > 2048) {
    return false;
  }

  if (value.trim() === "") return true;

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

const validateGame = (req, res, next) => {
  const body = req.body;

  const invalid = (message) =>
    res.status(400).json({ message });

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("Dados do jogo inválidos.");
  }

  const fields = Object.keys(body);

  if (fields.length === 0) {
    return invalid("Informe os dados do jogo.");
  }

  if (fields.some((field) => !allowedFields.includes(field))) {
    return invalid("A requisição contém campos não permitidos.");
  }

  if (req.method === "POST") {
    if (!body.title || !body.genre || !body.platform) {
      return invalid("Título, gênero e plataforma são obrigatórios.");
    }
  }

  if (
    body.title !== undefined &&
    !isValidText(body.title, 1, 200)
  ) {
    return invalid("O título deve ter entre 1 e 200 caracteres.");
  }

  if (
    body.description !== undefined &&
    !isValidText(body.description, 0, 10000)
  ) {
    return invalid("A descrição deve ter até 10000 caracteres.");
  }

  if (
    body.genre !== undefined &&
    !isValidText(body.genre, 1, 300)
  ) {
    return invalid("Gênero inválido.");
  }

  if (
    body.platform !== undefined &&
    !platforms.includes(body.platform)
  ) {
    return invalid("Plataforma inválida.");
  }

  if (
    body.releaseYear !== undefined &&
    body.releaseYear !== null &&
    (
      !Number.isInteger(body.releaseYear) ||
      body.releaseYear < 1950 ||
      body.releaseYear > new Date().getFullYear()
    )
  ) {
    return invalid("Ano de lançamento inválido.");
  }

  if (
    body.rating !== undefined &&
    (
      typeof body.rating !== "number" ||
      !Number.isFinite(body.rating) ||
      body.rating < 0 ||
      body.rating > 5
    )
  ) {
    return invalid("A avaliação deve estar entre 0 e 5.");
  }

  if (
    body.status !== undefined &&
    !statuses.includes(body.status)
  ) {
    return invalid("Status inválido.");
  }

  if (
    body.image !== undefined &&
    !isValidImage(body.image)
  ) {
    return invalid("A imagem deve possuir uma URL HTTP ou HTTPS válida.");
  }

  if (
    body.rawgId !== undefined &&
    body.rawgId !== null &&
    (
      !Number.isSafeInteger(body.rawgId) ||
      body.rawgId <= 0
    )
  ) {
    return invalid("Identificador do catálogo inválido.");
  }

  if (
    body.rawgSlug !== undefined &&
    !isValidText(body.rawgSlug, 0, 300)
  ) {
    return invalid("Identificador textual do catálogo inválido.");
  }

  next();
};

module.exports = validateGame;