
const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  registerUser,
  loginUser,
  updateProfilePicture
} = require("../controllers/authController");

const {
  getMyProfile,
  updateMyProfile
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");

const profileUploadDir = path.join(
  __dirname,
  "..",
  "uploads",
  "profiles"
);

fs.mkdirSync(profileUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, profileUploadDir);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const filename = `profile-${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${extension}`;

    callback(null, filename);
  }
});

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const allowedExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp"
];

const uploadProfilePicture = multer({
  storage,

  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
      allowedMimeTypes.includes(file.mimetype) &&
      allowedExtensions.includes(extension)
    ) {
      return callback(null, true);
    }

    const error = new Error(
      "Only JPG, PNG, and WEBP images are allowed."
    );

    error.statusCode = 400;
    callback(error);
  }
});

const handleUpload = (req, res, next) => {
  uploadProfilePicture.single("profile_picture")(
    req,
    res,
    (error) => {
      if (error) {
        error.statusCode = 400;

        if (error.code === "LIMIT_FILE_SIZE") {
          error.message = "Profile picture must be 2 MB or smaller.";
        }

        return next(error);
      }

      next();
    }
  );
};

// Registration
router.post(
  "/register",
  handleUpload,
  registerUser
);

// Login
router.post("/login", loginUser);

// Get logged-in user's profile
router.get(
  "/profile",
  protect,
  getMyProfile
);

// Update name, phone and address
router.put(
  "/profile",
  protect,
  updateMyProfile
);

// Update profile picture
router.put(
  "/profile-picture",
  protect,
  handleUpload,
  updateProfilePicture
);

module.exports = router;
