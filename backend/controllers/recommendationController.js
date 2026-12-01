
const { pool } = require("../config/db");

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const round = (value) => Math.round(value * 100) / 100;

const getRecommendations = async (req, res) => {
  try {
    const {
      budget,
      location = "",
      quantity = 1,
      preferredCrop = "",
    } = req.body || {};

    const requestedQuantity = Number(quantity);

    if (
      !Number.isSafeInteger(requestedQuantity) ||
      requestedQuantity < 1 ||
      requestedQuantity > 100000
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a valid positive whole number.",
      });
    }

    if (
      typeof location !== "string" ||
      typeof preferredCrop !== "string" ||
      location.length > 150 ||
      preferredCrop.length > 80
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid location or crop preference.",
      });
    }

    let maximumBudget = null;

    if (budget !== undefined && budget !== "") {
      maximumBudget = Number(budget);

      if (
        !Number.isFinite(maximumBudget) ||
        maximumBudget <= 0 ||
        maximumBudget > 1000000000
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid budget.",
        });
      }
    }

    const preferred = normalize(preferredCrop);
    const preferredLocation = normalize(location);

    const [listings] = await pool.execute(
      `
      SELECT
        l.id,
        l.farmer_id,
        l.crop_name,
        l.description,
        l.estimated_quantity,
        l.available_quantity,
        l.price_per_kg,
        l.harvest_date,
        l.location,
        l.image,
        l.status,
        l.created_at,
        l.updated_at,
        u.name AS farmer_name,
        u.address AS farmer_address,
        u.phone AS farmer_phone
      FROM listings l
      INNER JOIN users u ON u.id = l.farmer_id
      WHERE l.status = 'available'
        AND l.available_quantity >= ?
      ORDER BY l.created_at DESC
      `,
      [requestedQuantity]
    );

    if (!listings.length) {
      return res.status(200).json({
        success: true,
        algorithm: "explainable-weighted-ranking-v2",
        count: 0,
        message:
          "No crops currently have the required available quantity.",
        recommendations: [],
      });
    }

    const validPrices = listings
      .map((item) => Number(item.price_per_kg))
      .filter((price) => Number.isFinite(price) && price > 0);

    const lowestPrice = validPrices.length
      ? Math.min(...validPrices)
      : null;

    const highestPrice = validPrices.length
      ? Math.max(...validPrices)
      : null;

    const weights = {
      crop: 30,
      location: 20,
      budget: 20,
      stock: 15,
      price: 10,
      freshness: 5,
    };

    const now = Date.now();

    const recommendations = listings
      .map((crop) => {
        const pricePerKg = Number(crop.price_per_kg);
        const availableQuantity = Number(crop.available_quantity);

        if (
          !Number.isFinite(pricePerKg) ||
          pricePerKg <= 0 ||
          !Number.isFinite(availableQuantity) ||
          availableQuantity < requestedQuantity
        ) {
          return null;
        }

        const totalPrice = round(
          pricePerKg * requestedQuantity
        );

        if (
          maximumBudget !== null &&
          totalPrice > maximumBudget
        ) {
          return null;
        }

        const reasons = [];
        const scoreBreakdown = {};

        let earnedPoints = 0;
        let availablePoints = 0;

        const addScore = (key, points, reason) => {
          const maximum = weights[key];

          availablePoints += maximum;
          earnedPoints += points;

          scoreBreakdown[key] = round(
            (points / maximum) * 100
          );

          if (reason) reasons.push(reason);
        };

        const cropName = normalize(crop.crop_name);
        const cropLocation = normalize(crop.location);

        // Crop preference: 30%
        if (preferred) {
          const match =
            cropName === preferred
              ? 1
              : cropName.includes(preferred) ||
                  preferred.includes(cropName)
                ? 0.75
                : 0;

          addScore(
            "crop",
            weights.crop * match,
            match === 1
              ? "Exact match with your preferred crop"
              : match > 0
                ? "Closely matches your crop preference"
                : "Different crop from your preference"
          );
        }

        // Location: 20%
        if (preferredLocation) {
          const match =
            cropLocation === preferredLocation
              ? 1
              : cropLocation.includes(preferredLocation) ||
                  preferredLocation.includes(cropLocation)
                ? 0.75
                : 0;

          addScore(
            "location",
            weights.location * match,
            match === 1
              ? "Available in your preferred location"
              : match > 0
                ? "Available near your preferred location"
                : "Available in another location"
          );
        }

        // Budget: 20%
        if (maximumBudget !== null) {
          const usage = totalPrice / maximumBudget;

          const fit =
            usage <= 0.5
              ? 1
              : usage <= 0.75
                ? 0.85
                : usage <= 0.9
                  ? 0.65
                  : 0.4;

          addScore(
            "budget",
            weights.budget * fit,
            fit >= 0.85
              ? "Good fit for your budget"
              : "Within your available budget"
          );
        }

        // Stock: 15%
        const stockRatio =
          availableQuantity / requestedQuantity;

        const stockFit =
          stockRatio >= 5
            ? 1
            : stockRatio >= 2
              ? 0.8
              : 0.6;

        addScore(
          "stock",
          weights.stock * stockFit,
          stockRatio >= 5
            ? "Plenty of stock available"
            : stockRatio >= 2
              ? "Good stock availability"
              : "Required quantity is available"
        );

        // Price competitiveness: 10%
        let priceFit = 0.5;

        if (
          lowestPrice !== null &&
          highestPrice !== null
        ) {
          priceFit =
            highestPrice === lowestPrice
              ? 1
              : (highestPrice - pricePerKg) /
                (highestPrice - lowestPrice);
        }

        priceFit = Math.max(0, Math.min(1, priceFit));

        addScore(
          "price",
          weights.price * priceFit,
          pricePerKg === lowestPrice
            ? "Lowest price among current listings"
            : "Price compared with other available listings"
        );

        // Freshness: 5%
        const createdAt = new Date(crop.created_at).getTime();

        const ageDays = Number.isFinite(createdAt)
          ? Math.max(0, (now - createdAt) / 86400000)
          : null;

        const freshnessFit =
          ageDays === null
            ? 0.5
            : ageDays <= 2
              ? 1
              : ageDays <= 7
                ? 0.8
                : ageDays <= 30
                  ? 0.5
                  : 0.2;

        addScore(
          "freshness",
          weights.freshness * freshnessFit,
          freshnessFit >= 0.8
            ? "Recently published listing"
            : "Existing farmer listing"
        );

        const score = availablePoints
          ? Math.round(
              (earnedPoints / availablePoints) * 100
            )
          : 0;

        return {
          _id: String(crop.id),
          id: String(crop.id),

          farmer: {
            _id: String(crop.farmer_id),
            id: String(crop.farmer_id),
            name: crop.farmer_name,
            address: crop.farmer_address,
            phone: crop.farmer_phone,
          },

          cropName: crop.crop_name,
          description: crop.description || "",
          estimatedQuantity: Number(crop.estimated_quantity),
          availableQuantity,
          pricePerKg,
          totalPrice,
          harvestDate: crop.harvest_date,
          location: crop.location,
          image: crop.image || "",
          status: crop.status,
          createdAt: crop.created_at,
          updatedAt: crop.updated_at,

          recommendationScore: score,
          recommendationReasons: reasons,
          scoreBreakdown,
        };
      })
      .filter(Boolean)
      .sort(
        (a, b) =>
          b.recommendationScore - a.recommendationScore ||
          a.totalPrice - b.totalPrice ||
          b.availableQuantity - a.availableQuantity
      )
      .slice(0, 10);

    return res.status(200).json({
      success: true,
      algorithm: "explainable-weighted-ranking-v2",
      message: recommendations.length
        ? "Smart crop recommendations generated successfully."
        : "No matching crops found. Try changing your budget, crop preference or quantity.",
      count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    console.error("Smart Recommendation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate crop recommendations.",
    });
  }
};

module.exports = {
  getRecommendations,
};
