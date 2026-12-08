const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Envie uma imagem JPG, PNG ou WEBP.")
      );
    }

    cb(null, true);
  },
});

module.exports = (req, res, next) => {
  upload.single("avatar")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "A imagem deve ter no máximo 5 MB."
            : error.message,
      });
    }

    next();
  });
};