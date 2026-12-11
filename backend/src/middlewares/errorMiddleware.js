const errorMiddleware = (err, req, res, next) => {
  // Se a resposta já começou, o Express precisa encerrar a conexão.
  if (res.headersSent) {
    return next(err);
  }

  // Erros do leitor de JSON do Express: são do cliente, não do servidor.
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON inválido." });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Requisição grande demais." });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "Dados inválidos.",
      errors: Object.values(err.errors).map((item) => item.message),
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Identificador inválido." });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: "Registro duplicado." });
  }

  // Só erros inesperados vão para o log.
  console.error(err);

  res.status(500).json({ message: "Erro interno do servidor." });
};

module.exports = errorMiddleware;
