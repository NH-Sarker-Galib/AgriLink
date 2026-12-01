
const { pool } = require("../config/db");

const ALLOWED_CATEGORIES = ["fruit", "rice", "vegetable"];

const formatProduct = (row) => ({
  id: String(row.id),
  name: row.name,
  category: row.category,
  variety: row.variety || "",
  description: row.description || "",
  unit: row.unit || "kg",
  indicativePrice:
    row.indicative_price === null ? null : Number(row.indicative_price),
  imageUrl: row.image_url || "",
});

const getCatalogItems = async (req, res) => {
  try {
    const category = String(req.query.category || "").trim().toLowerCase();
    const search = String(req.query.search || "").trim();

    if (category && !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid catalog category.",
      });
    }

    let sql = `
      SELECT id, name, category, variety, description, unit,
             indicative_price, image_url
      FROM product_catalog
      WHERE 1 = 1
    `;

    const params = [];

    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }

    if (search) {
      sql += `
        AND (
          name LIKE ?
          OR variety LIKE ?
          OR description LIKE ?
        )
      `;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    sql += `
      ORDER BY
        FIELD(category, 'fruit', 'rice', 'vegetable'),
        name ASC,
        variety ASC
    `;

    const [rows] = await pool.execute(sql, params);
    const products = rows.map(formatProduct);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
      items: products,
    });
  } catch (error) {
    console.error("CATALOG ITEMS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load catalog products. Check backend database.",
    });
  }
};

const getCatalogCategories = async (_req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT category, COUNT(*) AS product_count
      FROM product_catalog
      GROUP BY category
      ORDER BY FIELD(category, 'fruit', 'rice', 'vegetable')
    `);

    const categories = rows.map((row) => ({
      id: row.category,
      name: row.category,
      category: row.category,
      count: Number(row.product_count),
    }));

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("CATALOG CATEGORIES ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load catalog categories. Check backend database.",
    });
  }
};

// Backward-compatible endpoint: GET /api/catalog
const listCatalog = getCatalogItems;

module.exports = {
  listCatalog,
  getCatalogItems,
  getCatalogCategories,
};
