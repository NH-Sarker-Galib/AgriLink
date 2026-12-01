
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, ShoppingBasket, Leaf, Wheat, Apple,
  RefreshCw, Package, MapPin, X, UserCircle,
  Phone, Sprout
} from "lucide-react";

import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const CATEGORY_CONFIG = {
  all: { en: "All Products", bn: "সব পণ্য", icon: ShoppingBasket },
  fruits: { en: "Fruits", bn: "ফলমূল", icon: Apple },
  rice: { en: "Rice", bn: "চাল", icon: Wheat },
  vegetables: { en: "Vegetables", bn: "শাকসবজি", icon: Leaf }
};

const EMOJI = {
  fruits: "🍎",
  rice: "🌾",
  vegetables: "🥬"
};

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const normalizeName = (value) =>
  normalize(value).replace(/[^a-z0-9]/g, "");

const normalizeCategory = (value) => {
  const category = normalize(value);

  if (["fruit", "fruits"].includes(category)) return "fruits";
  if (["vegetable", "vegetables"].includes(category))
    return "vegetables";
  if (category === "rice") return "rice";

  return "";
};

const classifyCrop = (name, catalog) => {
  const key = normalizeName(name);

  const found = catalog.find(
    (item) => normalizeName(item.name) === key
  );

  if (found) return normalizeCategory(found.category);

  const value = normalize(name);

  const riceWords = [
    "rice", "dhan", "paddy", "basmati",
    "miniket", "chinigura", "atop", "brri"
  ];

  const fruitWords = [
    "banana", "mango", "papaya", "papaiya",
    "apple", "orange", "guava", "jackfruit",
    "pineapple", "lychee", "litchi",
    "watermelon", "lemon", "coconut", "grape"
  ];

  if (riceWords.some((word) => value.includes(word)))
    return "rice";

  if (fruitWords.some((word) => value.includes(word)))
    return "fruits";

  return "vegetables";
};

const BACKEND_URL = (
  api.defaults.baseURL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const imageUrl = (value) => {
  if (!value) return "";

  const url = String(value).trim();

  if (/^(https?:|data:)/i.test(url)) return url;

  return `${BACKEND_URL}/${url.replace(/^\/+/, "")}`;
};

const money = (value) =>
  Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const isAvailable = (listing) =>
  normalize(listing.status) === "available" &&
  Number(listing.availableQuantity ?? 0) > 0;

function FarmerInfo({ listing, bn }) {
  const farmer = listing.farmer || {};

  const photo = imageUrl(
    farmer.profilePicture || farmer.profile_picture
  );

  return (
    <div className="mt-3 rounded-xl border border-[#E3EBDD] bg-[#F7FAF4] p-3">
      <div className="flex items-center gap-2">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4EEDB]">
          {photo ? (
            <img
              src={photo}
              alt={farmer.name || "Farmer"}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <UserCircle size={27} className="text-[#78905D]" />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-[#254832]">
            {farmer.name || (bn ? "কৃষক" : "Farmer")}
          </p>
          <p className="text-[10px] text-[#82907B]">
            {bn ? "নিবন্ধিত কৃষক" : "Registered Farmer"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 text-xs text-[#667B66]">
        <MapPin size={13} className="mt-0.5 shrink-0" />
        <span>{listing.location || farmer.address || "Bangladesh"}</span>
      </div>

      {farmer.phone && (
        <a
          href={`tel:${farmer.phone}`}
          className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#28543A]"
        >
          <Phone size={13} />
          {farmer.phone}
        </a>
      )}
    </div>
  );
}

function BrowseCrops() {
  const { language } = useLanguage();
  const bn = language === "bn";

  const [catalog, setCatalog] = useState([]);
  const [listings, setListings] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const [catalogResponse, listingResponse] = await Promise.all([
        api.get("/catalog"),
        api.get("/listings", {
          params: { includeSoldOut: true }
        })
      ]);

      if (!catalogResponse.data?.success) {
        throw new Error("Failed to load catalog");
      }

      if (!listingResponse.data?.success) {
        throw new Error("Failed to load farmer listings");
      }

      const products = catalogResponse.data.products ||
        catalogResponse.data.items || [];

      const crops = listingResponse.data.listings || [];

      setCatalog(Array.isArray(products) ? products : []);
      setListings(Array.isArray(crops) ? crops : []);

    } catch (err) {
      console.error("Browse crops error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load products"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const products = useMemo(() => {
    const result = [];
    const matchedCatalogIds = new Set();

    // Every farmer listing becomes a real product card.
    for (const listing of listings) {
      const cropName = listing.cropName || listing.crop_name || "";

      const catalogItem = catalog.find(
        (item) => normalizeName(item.name) === normalizeName(cropName)
      );

      if (catalogItem) {
        matchedCatalogIds.add(String(catalogItem.id));
      }

      result.push({
        key: `listing-${listing.id || listing._id}`,
        type: "listing",
        id: String(listing.id || listing._id),
        name: cropName,
        category: catalogItem
          ? normalizeCategory(catalogItem.category)
          : classifyCrop(cropName, catalog),
        description: listing.description || catalogItem?.description || "",
        variety: catalogItem?.variety || "",
        unit: "kg",
        image: listing.image || catalogItem?.imageUrl || "",
        price: Number(listing.pricePerKg || 0),
        quantity: Number(listing.availableQuantity || 0),
        location: listing.location || listing.farmer?.address || "",
        available: isAvailable(listing),
        farmerListing: listing,
        createdAt: listing.createdAt || ""
      });
    }

    // Catalog products with no farmer listing remain visible.
    for (const item of catalog) {
      if (matchedCatalogIds.has(String(item.id))) continue;

      result.push({
        key: `catalog-${item.id}`,
        type: "catalog",
        id: String(item.id),
        name: item.name,
        category: normalizeCategory(item.category),
        description: item.description || "",
        variety: item.variety || "",
        unit: item.unit || "kg",
        image: item.imageUrl || "",
        price: item.indicativePrice,
        quantity: 0,
        location: "Bangladesh",
        available: false,
        farmerListing: null,
        createdAt: ""
      });
    }

    // In-stock first, out-of-stock last.
    return result.sort((a, b) => {
      if (a.available !== b.available) {
        return a.available ? -1 : 1;
      }

      if (a.available && b.available) {
        return new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0);
      }

      return a.name.localeCompare(b.name);
    });
  }, [catalog, listings]);

  const filteredProducts = useMemo(() => {
    const keyword = normalize(search);

    return products.filter((product) => {
      const categoryMatches =
        activeCategory === "all" ||
        product.category === activeCategory;

      const searchMatches =
        !keyword ||
        normalize(product.name).includes(keyword) ||
        normalize(product.description).includes(keyword) ||
        normalize(product.variety).includes(keyword) ||
        normalize(product.location).includes(keyword) ||
        normalize(product.farmerListing?.farmer?.name)
          .includes(keyword);

      return categoryMatches && searchMatches;
    });
  }, [products, activeCategory, search]);

  const categoryCount = (category) =>
    category === "all"
      ? products.length
      : products.filter((item) => item.category === category).length;

  const availableCount = filteredProducts.filter(
    (item) => item.available
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF9F4] pb-16">

      <section className="bg-[#244B35] px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-2 text-sm text-[#E8D59A]">
            <Leaf size={17} />
            {bn ? "AgriLink কৃষি বাজার" : "AgriLink Marketplace"}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">
            {bn ? "তাজা কৃষি পণ্য" : "Discover Fresh Products"}
          </h1>

          <p className="mt-3 text-sm text-white/75">
            {bn
              ? "সরাসরি কৃষকের কাছ থেকে ফসল সংগ্রহ করুন।"
              : "Explore fresh products directly from local farmers."}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 pt-8">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#203B2B]">
              {bn ? "সকল পণ্য" : "Browse Products"}
            </h2>
            <p className="mt-1 text-xs text-[#849184]">
              {products.length} {bn ? "টি পণ্য" : "products"}
            </p>
          </div>

          <button
            onClick={() => loadProducts(true)}
            disabled={loading || refreshing}
            className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm text-[#28543A] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {bn ? "রিফ্রেশ" : "Refresh"}
          </button>
        </div>

        <div className="relative mt-6">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#849184]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={bn ? "পণ্য খুঁজুন..." : "Search products..."}
            className="w-full rounded-xl border border-[#DCE5D8] bg-white py-3 pl-11 pr-10 text-sm outline-none focus:border-[#28543A]"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2"
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-3">
          {Object.entries(CATEGORY_CONFIG).map(([key, config]) => {
            const Icon = config.icon;
            const active = activeCategory === key;

            return (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs transition ${
                  active
                    ? "border-[#28543A] bg-[#28543A] text-white"
                    : "border-[#DCE5D8] bg-white text-[#526553]"
                }`}
              >
                <Icon size={14} />
                {bn ? config.bn : config.en}
                <span className="rounded-full bg-black/5 px-2 py-0.5">
                  {categoryCount(key)}
                </span>
              </button>
            );
          })}
        </div>

        {!loading && !error && (
          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            <span className="rounded-full bg-green-100 px-3 py-1.5 font-semibold text-green-800">
              {bn ? "স্টকে আছে" : "In Stock"}: {availableCount}
            </span>
            <span className="rounded-full bg-gray-100 px-3 py-1.5 font-semibold text-gray-600">
              {bn ? "স্টক নেই" : "Out of Stock"}:{" "}
              {filteredProducts.length - availableCount}
            </span>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={() => loadProducts()}
              className="ml-3 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-[#849184]">
            <RefreshCw className="mx-auto mb-3 animate-spin" />
            {bn ? "লোড হচ্ছে..." : "Loading products..."}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product.key}
                className="overflow-hidden rounded-2xl border border-[#E5E8DE] bg-white shadow-sm"
              >
                <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[#EEF3E8]">
                  {product.image ? (
                    <img
                      src={imageUrl(product.image)}
                      alt={product.name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="text-6xl">
                      {EMOJI[product.category] || "🌱"}
                    </span>
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[10px] font-semibold capitalize text-[#28543A]">
                    {product.category || "Crop"}
                  </span>

                  <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-semibold ${
                    product.available
                      ? "bg-green-100 text-green-800"
                      : "bg-white text-gray-600"
                  }`}>
                    {product.available ? "In Stock" : "Out of Stock"}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="text-base font-bold text-[#203B2B]">
                    {product.name}
                  </h3>

                  {product.variety && (
                    <p className="mt-1 text-xs text-[#78905D]">
                      {product.variety}
                    </p>
                  )}

                  <p className="mt-2 min-h-10 text-xs leading-5 text-[#849184]">
                    {product.description || "Fresh agricultural product"}
                  </p>

                  <div className="mt-3 flex items-center gap-1.5 text-xs text-[#849184]">
                    <MapPin size={13} />
                    <span>{product.location}</span>
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-[#EDF0E8] pt-3">
                    <div>
                      <p className="text-[10px] text-[#849184]">
                        {product.type === "listing"
                          ? "Farmer Price"
                          : "Indicative Price"}{" "}
                        / {product.unit}
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-[#28543A]">
                        {product.price == null
                          ? "Price N/A"
                          : `৳${money(product.price)}`}
                      </p>
                    </div>

                    <div className="text-right">
                      <Package
                        size={15}
                        className="ml-auto text-[#78905D]"
                      />
                      <p className="mt-1 text-[10px] text-[#849184]">
                        {product.type === "listing"
                          ? `${product.quantity} kg`
                          : "Catalog"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#EDF0E8] pt-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold text-[#203B2B]">
                      <Sprout size={14} className="text-[#548B48]" />
                      {bn ? "কৃষকের তথ্য" : "Farmer Information"}
                    </h4>

                    {product.farmerListing ? (
                      <FarmerInfo
                        listing={product.farmerListing}
                        bn={bn}
                      />
                    ) : (
                      <div className="mt-3 rounded-xl border border-dashed border-[#DCE5D8] bg-[#F8FAF6] p-4 text-center">
                        <UserCircle
                          size={24}
                          className="mx-auto text-[#A3B09D]"
                        />
                        <p className="mt-2 text-[11px] text-[#849184]">
                          {bn
                            ? "এই পণ্যের কোনো কৃষক তালিকাভুক্ত নেই"
                            : "No farmer listing available"}
                        </p>
                      </div>
                    )}
                  </div>

                  {product.available && product.type === "listing" && (
                    <Link
                      to={`/crops/${product.id}`}
                      className="mt-4 block rounded-xl bg-[#28543A] px-4 py-3 text-center text-xs font-bold text-white transition hover:bg-[#1D3D2A]"
                    >
                      {bn ? "বিস্তারিত দেখুন" : "View Crop Details"}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="py-16 text-center text-[#849184]">
            <ShoppingBasket size={36} className="mx-auto mb-3" />
            <p>{bn ? "কোনো পণ্য পাওয়া যায়নি" : "No products found"}</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default BrowseCrops;
