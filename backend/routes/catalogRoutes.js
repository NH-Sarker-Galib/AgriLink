
const express = require("express");
const router = express.Router();

const {
  listCatalog,
  getCatalogItems,
  getCatalogCategories,
} = require("../controllers/catalogController");

// GET /api/catalog
router.get("/", listCatalog);

// GET /api/catalog/items
router.get("/items", getCatalogItems);

// GET /api/catalog/categories
router.get("/categories", getCatalogCategories);

module.exports = router;
