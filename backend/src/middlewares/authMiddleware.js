const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    // O campo "code" deixa o front distinguir token ruim de outros 401
    // (como "senha atual incorreta"), sem depender do texto da mensagem.
    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Token não informado.", code: "AUTH_TOKEN_INVALID" });
    }

    const token = authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Token inválido ou expirado.",
      code: "AUTH_TOKEN_INVALID",
    });
  }
};

module.exports = authMiddleware;
