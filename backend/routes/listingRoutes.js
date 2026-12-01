
const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { protect } = require("../middleware/authMiddleware");

const {
  createListing,
  getAllListings,
  getMyListings,
  updateListing,
  deleteListing
} = require("../controllers/listingController");

const {
  getRecommendations
} = require("../controllers/recommendationController");

const productUploadDir = path.join(
  __dirname,
  "..",
  "uploads",
  "products"
);

fs.mkdirSync(productUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, productUploadDir);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const filename = `product-${Date.now()}-${Math.round(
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

const uploadProductImage = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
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
      "Only JPG, PNG, and WEBP product images are allowed."
    );

    error.statusCode = 400;
    callback(error);
  }
});

const handleProductUpload = (req, res, next) => {
  uploadProductImage.single("imageFile")(
    req,
    res,
    (error) => {
      if (error) {
        error.statusCode = 400;

        if (error.code === "LIMIT_FILE_SIZE") {
          error.message = "Product image must be 5 MB or smaller.";
        }

        return next(error);
      }

      next();
    }
  );
};

// Public routes
router.get("/", getAllListings);
router.post("/recommendations", getRecommendations);

// Protected routes
router.get("/my-listings", protect, getMyListings);

router.post(
  "/",
  protect,
  handleProductUpload,
  createListing
);

router.put(
  "/:id",
  protect,
  handleProductUpload,
  updateListing
);

router.delete("/:id", protect, deleteListing);

module.exports = router;
