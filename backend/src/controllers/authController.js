// Controllers de autenticação
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const isValidEmail = (email) => {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
};

const isValidPassword = (password, minLength = 6) => {
  return (
    typeof password === "string" &&
    password.length >= minLength &&
    Buffer.byteLength(password, "utf8") <= 72
  );
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        message: "O nome deve ter entre 2 e 100 caracteres.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Informe um email válido.",
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: "A senha deve ter pelo menos 6 caracteres e no máximo 72 bytes.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });
    if (existingUser) {
      return res.status(409).json({ message: "Email já cadastrado." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Usuário criado com sucesso.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || "",
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email já cadastrado.",
      });
    }

    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!isValidEmail(email) || !isValidPassword(password, 1)) {
      return res.status(400).json({
        message: "Informe um email e uma senha válidos.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });
    if (!user) {
      return res.status(401).json({ message: "Email ou senha inválidos." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Email ou senha inválidos." });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login realizado com sucesso.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || "",
      },
    });
  } catch (error) {
    next(error);
  }
};


const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        message: "Informe a senha atual e a nova senha.",
      });
    }

    if (!isValidPassword(newPassword, 8)) {
      return res.status(400).json({
        message: "A nova senha deve ter pelo menos 8 caracteres e no máximo 72 bytes.",
      });
    }

    if (!isValidPassword(currentPassword, 1)) {
      return res.status(400).json({
        message: "Senha atual inválida.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "A nova senha deve ser diferente da senha atual.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Senha atual incorreta.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      message: "Senha alterada com sucesso.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, changePassword };