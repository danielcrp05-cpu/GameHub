const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

// Nas rotas autenticadas, o limite vale por usuário (id do token).
// Se por algum motivo não houver usuário, cai para o IP.
const byUser = (req) => String(req.user?.id || ipKeyGenerator(req.ip));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    message:
      "Muitas tentativas de login. Tente novamente em 15 minutos.",
  },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Muitas tentativas de cadastro. Tente novamente mais tarde.",
  },
});

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Muitas tentativas de alteração de senha. Tente novamente mais tarde.",
  },
});

// Busca e "Explorar" chamam a IGDB (cota de ~4 requisições por segundo por chave).
const catalogLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  keyGenerator: byUser,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Muitas pesquisas em pouco tempo. Aguarde um minuto.",
  },
});

// O processamento da foto (sharp) consome CPU.
const avatarLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: byUser,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Muitos envios de foto. Tente novamente em alguns minutos.",
  },
});

module.exports = {
  loginLimiter,
  registerLimiter,
  passwordLimiter,
  catalogLimiter,
  avatarLimiter,
};