
import { useCallback, useEffect, useState } from "react";
import {
  Sprout,
  Package,
  ShoppingBasket,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  X,
  MapPin,
  CalendarDays,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Leaf,
  Phone,
  Save,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const emptyForm = {
  cropName: "",
  description: "",
  estimatedQuantity: "",
  availableQuantity: "",
  pricePerKg: "",
  harvestDate: "",
  location: "",
  image: "",
};

const BACKEND_URL = (api.defaults.baseURL || "http://localhost:5000/api")
  .replace(/\/api\/?$/, "");

function getImageUrl(image) {
  if (!image) return "";

  const value = String(image).trim();

  if (!value) return "";

  if (
    /^https?:\/\//i.test(value) ||
    value.startsWith("data:")
  ) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${BACKEND_URL}${value}`;
  }

  return `${BACKEND_URL}/${value}`;
}

function FarmerDashboard() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const tr = (en, bn) => (language === "bn" ? bn : en);

  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [listingResponse, bookingResponse] = await Promise.all([
        api.get("/listings/my-listings"),
        api.get("/bookings/farmer-bookings"),
      ]);

      setListings(
        listingResponse.data.listings ||
          listingResponse.data ||
          []
      );

      setBookings(
        bookingResponse.data.bookings ||
          bookingResponse.data ||
          []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          tr(
            "Unable to load dashboard information.",
            "ড্যাশবোর্ডের তথ্য লোড করা যায়নি।"
          )
      );
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const totalAvailable = listings.reduce(
    (sum, item) => sum + Number(item.availableQuantity || 0),
    0
  );

  const totalEstimated = listings.reduce(
    (sum, item) => sum + Number(item.estimatedQuantity || 0),
    0
  );

  const pendingBookings = bookings.filter(
    (item) => item.status === "pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (item) => item.status === "confirmed"
  ).length;

  const bookingValue = bookings
    .filter((item) => item.status !== "cancelled")
    .reduce(
      (sum, item) => sum + Number(item.totalPrice || 0),
      0
    );

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  const formatDate = (date) => {
    if (!date) return tr("Not specified", "উল্লেখ করা হয়নি");

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return tr("Not specified", "উল্লেখ করা হয়নি");
    }

    return parsedDate.toLocaleDateString(
      language === "bn" ? "bn-BD" : "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const statusStyle = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      confirmed: "bg-green-50 text-green-700 border-green-200",
      cancelled: "bg-red-50 text-red-700 border-red-200",
      completed: "bg-blue-50 text-blue-700 border-blue-200",
    };

    return styles[status] || "bg-gray-50 text-gray-600 border-gray-200";
  };

  const StatusIcon = ({ status }) => {
    if (status === "confirmed") return <CheckCircle2 size={14} />;
    if (status === "cancelled") return <XCircle size={14} />;
    if (status === "completed") return <CheckCircle2 size={14} />;
    return <Clock size={14} />;
  };

  const paymentStatusStyle = (status) => {
    const styles = {
      paid: "bg-green-50 text-green-700 border-green-200",
      unpaid: "bg-amber-50 text-amber-700 border-amber-200",
      failed: "bg-red-50 text-red-700 border-red-200",
      refunded: "bg-blue-50 text-blue-700 border-blue-200",
    };

    return styles[status] || styles.unpaid;
  };

  // ==========================================
  // CREATE LISTING FORM
  // ==========================================

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImage(null);
    setImagePreview("");
    setError("");
    setSuccess("");
    setFormOpen(true);
  };

  // ==========================================
  // EDIT LISTING FORM
  // ==========================================

  const openEditForm = (listing) => {
    setEditingId(listing._id);

    setForm({
      cropName: listing.cropName || "",
      description: listing.description || "",
      estimatedQuantity: listing.estimatedQuantity ?? "",
      availableQuantity: listing.availableQuantity ?? "",
      pricePerKg: listing.pricePerKg ?? "",
      harvestDate: listing.harvestDate
        ? new Date(listing.harvestDate).toISOString().split("T")[0]
        : "",
      location: listing.location || "",
      image: listing.image || "",
    });

    setSelectedImage(null);
    setImagePreview(getImageUrl(listing.image));

    setError("");
    setSuccess("");
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setSelectedImage(null);
    setImagePreview("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // IMAGE UPLOAD AND PREVIEW
  // ==========================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        tr(
          "Please select a JPG, PNG, or WEBP image.",
          "JPG, PNG অথবা WEBP ছবি নির্বাচন করুন।"
        )
      );

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        tr(
          "Image size must be 5 MB or less.",
          "ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।"
        )
      );

      e.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ==========================================
  // CREATE / UPDATE LISTING
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const estimatedQuantity = Number(form.estimatedQuantity);
    const availableQuantity = Number(form.availableQuantity);
    const pricePerKg = Number(form.pricePerKg);

    if (
      !form.cropName.trim() ||
      !form.harvestDate ||
      !form.location.trim() ||
      !Number.isSafeInteger(estimatedQuantity) ||
      estimatedQuantity < 1 ||
      !Number.isFinite(pricePerKg) ||
      pricePerKg <= 0
    ) {
      setError(
        tr(
          "Please enter valid crop information, a positive whole-number estimated quantity, and a valid price.",
          "সঠিক ফসলের তথ্য, ধনাত্মক পূর্ণসংখ্যার পরিমাণ এবং সঠিক মূল্য লিখুন।"
        )
      );

      return;
    }

    if (
      editingId &&
      (
        !Number.isSafeInteger(availableQuantity) ||
        availableQuantity < 0 ||
        availableQuantity > estimatedQuantity
      )
    ) {
      setError(
        tr(
          "Available quantity must be a whole number between 0 and the estimated quantity.",
          "উপলব্ধ পরিমাণ ০ থেকে আনুমানিক পরিমাণের মধ্যে পূর্ণসংখ্যা হতে হবে।"
        )
      );

      return;
    }

    setSaving(true);

    try {
      const payload = new FormData();

      payload.append("cropName", form.cropName.trim());
      payload.append("description", form.description.trim());
      payload.append("estimatedQuantity", String(estimatedQuantity));
      payload.append("pricePerKg", String(pricePerKg));
      payload.append("harvestDate", form.harvestDate);
      payload.append("location", form.location.trim());
      payload.append("image", form.image.trim());

      if (selectedImage) {
        payload.append("imageFile", selectedImage);
      }

      if (editingId) {
        payload.append(
          "availableQuantity",
          String(availableQuantity)
        );

        await api.put(`/listings/${editingId}`, payload);

        setSuccess(
          tr(
            "Your crop listing has been updated successfully.",
            "আপনার ফসলের তথ্য সফলভাবে আপডেট হয়েছে।"
          )
        );
      } else {
        await api.post("/listings", payload);

        setSuccess(
          tr(
            "Your new crop listing has been created successfully.",
            "আপনার নতুন ফসলের তালিকা সফলভাবে তৈরি হয়েছে।"
          )
        );
      }

      closeForm();
      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          tr(
            "Unable to save crop listing. Please try again.",
            "ফসলের তথ্য সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।"
          )
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE LISTING
  // ==========================================

  const handleDelete = async (listingId) => {
    const confirmed = window.confirm(
      tr(
        "Are you sure you want to delete this crop listing?",
        "আপনি কি নিশ্চিত যে এই ফসলের তালিকাটি মুছে ফেলতে চান?"
      )
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/listings/${listingId}`);

      setSuccess(
        tr(
          "Crop listing deleted successfully.",
          "ফসলের তালিকা সফলভাবে মুছে ফেলা হয়েছে।"
        )
      );

      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          tr(
            "Unable to delete this listing.",
            "তালিকাটি মুছে ফেলা যায়নি।"
          )
      );
    }
  };

  // ==========================================
  // UPDATE BOOKING STATUS
  // ==========================================

  const handleBookingStatus = async (bookingId, status) => {
    const actionMessage =
      status === "cancelled"
        ? tr(
            "Are you sure you want to cancel this booking?",
            "আপনি কি নিশ্চিত যে এই বুকিংটি বাতিল করতে চান?"
          )
        : status === "confirmed"
          ? tr(
              "Confirm this customer booking?",
              "আপনি কি এই ক্রেতার বুকিংটি নিশ্চিত করতে চান?"
            )
          : tr(
              "Mark this booking as completed?",
              "এই বুকিংটি সম্পন্ন হিসেবে চিহ্নিত করতে চান?"
            );

    if (!window.confirm(actionMessage)) return;

    setError("");
    setSuccess("");

    try {
      const response = await api.patch(
        `/bookings/${bookingId}/status`,
        { status }
      );

      setSuccess(
        response.data.message ||
          tr(
            `Booking ${status} successfully.`,
            `বুকিংয়ের অবস্থা সফলভাবে ${
              status === "confirmed"
                ? "নিশ্চিত"
                : status === "cancelled"
                  ? "বাতিল"
                  : "সম্পন্ন"
            } করা হয়েছে।`
          )
      );

      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          tr(
            "Unable to update booking status.",
            "বুকিংয়ের অবস্থা আপডেট করা যায়নি।"
          )
      );
    }
  };

  // ==========================================
  // IMAGE FALLBACK
  // ==========================================

  const handleImageError = (e) => {
    e.currentTarget.classList.add("hidden");

    const fallback = e.currentTarget.nextElementSibling;

    if (fallback) {
      fallback.classList.remove("hidden");
    }
  };

  // ==========================================
  // DASHBOARD UI
  // ==========================================

  return (
    <main className="min-h-screen bg-[#FAF9F4]">

      {/* Dashboard Header */}
      <section className="relative overflow-hidden bg-[#244B35] px-5 py-12 text-white sm:px-8 lg:px-16 lg:py-16">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#78905D]/20 blur-3xl" />

        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-[#E8D59A]">
              <Sprout size={17} />
              {tr("Farmer Workspace", "কৃষক ড্যাশবোর্ড")}
            </div>

            <h1 className="mt-5 text-3xl font-bold sm:text-5xl">
              {tr("Welcome back", "স্বাগতম")},{" "}
              {user?.name?.split(" ")[0] || tr("Farmer", "কৃষক")}!
            </h1>

            <p className="mt-4 max-w-xl leading-7 text-white/75">
              {tr(
                "Manage your harvests, monitor bookings, and grow your",
                "আপনার ফসল পরিচালনা করুন, বুকিং পর্যবেক্ষণ করুন এবং"
              )}
              {tr(
                " agricultural business with AgriLink.",
                " AgriLink-এর মাধ্যমে আপনার কৃষি ব্যবসা এগিয়ে নিন।"
              )}
            </p>
          </div>

          <button
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-[#E8D59A] px-7 py-4 font-bold text-[#244B35] shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
          >
            <Plus size={19} />
            {tr("Add New Crop", "নতুন ফসল যোগ করুন")}
          </button>
        </div>
      </section>

      {/* Dashboard Content */}
      <section className="px-5 py-12 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">

          {/* Error and Success */}
          {error && !formOpen && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && !formOpen && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          {/* Statistics */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-[#EEF4E9] p-3 text-[#47754A]">
                  <Package size={23} />
                </div>

                <span className="text-xs font-semibold text-[#849184]">
                  {tr("Listings", "তালিকা")}
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#203B2B]">
                {listings.length}
              </p>

              <p className="mt-1 text-sm text-[#849184]">
                {tr("Total Crop Listings", "মোট ফসলের তালিকা")}
              </p>
            </div>

            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-[#F0F2E5] p-3 text-[#78905D]">
                  <Sprout size={23} />
                </div>

                <span className="text-xs font-semibold text-[#849184]">
                  {tr("Inventory", "মজুত")}
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#203B2B]">
                {totalAvailable.toLocaleString(language === "bn" ? "bn-BD" : "en-US")} kg
              </p>

              <p className="mt-1 text-sm text-[#849184]">
                {tr("Available Stock", "উপলব্ধ ফসল")}
              </p>
            </div>

            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-[#FFF4E6] p-3 text-[#B78A36]">
                  <ShoppingBasket size={23} />
                </div>

                <span className="text-xs font-semibold text-[#849184]">
                  {tr("Bookings", "বুকিং")}
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#203B2B]">
                {bookings.length}
              </p>

              <p className="mt-1 text-sm text-[#849184]">
                {tr("Total Customer Bookings", "মোট ক্রেতার বুকিং")}
              </p>
            </div>

            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-[#EAF0F8] p-3 text-[#5275A1]">
                  <Wallet size={23} />
                </div>

                <span className="text-xs font-semibold text-[#849184]">
                  {tr("Booking Value", "বুকিং মূল্য")}
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#203B2B]">
                ৳{bookingValue.toLocaleString(language === "bn" ? "bn-BD" : "en-US")}
              </p>

              <p className="mt-1 text-sm text-[#849184]">
                {tr("Total Booking Value", "মোট বুকিং মূল্য")}
              </p>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-[#E5E8DE] bg-white p-5">
              <p className="text-sm text-[#849184]">
                {tr("Estimated Harvest", "আনুমানিক ফসল")}
              </p>

              <p className="mt-2 text-2xl font-bold text-[#28543A]">
                {totalEstimated.toLocaleString(language === "bn" ? "bn-BD" : "en-US")} kg
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E8DE] bg-white p-5">
              <p className="text-sm text-[#849184]">
                {tr("Pending Bookings", "অপেক্ষমাণ বুকিং")}
              </p>

              <p className="mt-2 text-2xl font-bold text-amber-600">
                {pendingBookings}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E8DE] bg-white p-5">
              <p className="text-sm text-[#849184]">
                {tr("Confirmed Bookings", "নিশ্চিত বুকিং")}
              </p>

              <p className="mt-2 text-2xl font-bold text-green-700">
                {confirmedBookings}
              </p>
            </div>
          </div>

          {/* My Crop Listings */}
          <div className="mt-14">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
                  {tr("Farm Inventory", "খামারের মজুত")}
                </p>

                <h2 className="mt-2 text-3xl font-bold text-[#203B2B]">
                  {tr("My Crop Listings", "আমার ফসলের তালিকা")}
                </h2>

                <p className="mt-2 text-sm text-[#849184]">
                  {tr(
                    "Manage, update, and monitor your listed crops.",
                    "আপনার তালিকাভুক্ত ফসল পরিচালনা ও আপডেট করুন।"
                  )}
                </p>
              </div>

              <button
                onClick={fetchDashboard}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-[#D8E1D4] bg-white px-5 py-3 text-sm font-semibold text-[#28543A] transition hover:bg-[#EEF4E9] disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                {tr("Refresh", "রিফ্রেশ")}
              </button>
            </div>

            {loading ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="overflow-hidden rounded-3xl border border-[#E5E8DE] bg-white"
                  >
                    <div className="h-48 animate-pulse bg-[#E8EDE3]" />

                    <div className="space-y-4 p-6">
                      <div className="h-5 w-2/3 animate-pulse rounded bg-[#E8EDE3]" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-[#E8EDE3]" />
                      <div className="h-10 animate-pulse rounded-xl bg-[#E8EDE3]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : listings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#CDD9C8] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EEF4E9] text-[#78905D]">
                  <Sprout size={38} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#203B2B]">
                  {tr("No crops listed yet", "এখনো কোনো ফসল যোগ করেননি")}
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#849184]">
                  {tr(
                    "Start by adding your first crop to AgriLink.",
                    "AgriLink-এ আপনার প্রথম ফসলটি যোগ করে শুরু করুন।"
                  )}
                </p>

                <button
                  onClick={openCreateForm}
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#28543A] px-6 py-3 font-semibold text-white hover:bg-[#1D432D]"
                >
                  <Plus size={18} />
                  {tr("Add Your First Crop", "আপনার প্রথম ফসল যোগ করুন")}
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {listings.map((listing) => (
                  <article
                    key={listing._id}
                    className="overflow-hidden rounded-3xl border border-[#E5E8DE] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#314D35]/10"
                  >
                    <div className="relative h-48 bg-[#E8EDE3]">
                      {listing.image ? (
                        <>
                          <img
                            src={getImageUrl(listing.image)}
                            alt={listing.cropName}
                            onError={handleImageError}
                            className="h-full w-full object-cover"
                          />

                          <div className="hidden h-full flex-col items-center justify-center gap-3 text-[#78905D]">
                            <Leaf size={43} />
                            <span className="text-sm">
                              {tr("Farm Fresh Produce", "খামারের টাটকা ফসল")}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-3 text-[#78905D]">
                          <Leaf size={43} />
                          <span className="text-sm">
                            {tr("Farm Fresh Produce", "খামারের টাটকা ফসল")}
                          </span>
                        </div>
                      )}

                      <span
                        className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${
                          listing.availableQuantity > 0
                            ? "bg-white/95 text-[#47754A]"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {listing.availableQuantity > 0
                          ? tr("In Stock", "স্টকে আছে")
                          : tr("Out of Stock", "স্টক শেষ")}
                      </span>
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-bold capitalize text-[#203B2B]">
                            {listing.cropName}
                          </h3>

                          <p className="mt-2 flex items-center gap-1.5 text-sm text-[#849184]">
                            <MapPin size={15} className="text-[#78905D]" />
                            {listing.location}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#EEF4E9] p-2.5 text-[#47754A]">
                          <Leaf size={21} />
                        </div>
                      </div>

                      <div className="my-5 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-[#F5F6F0] p-3">
                          <p className="text-xs text-[#849184]">
                            {tr("Available", "উপলব্ধ")}
                          </p>

                          <p className="mt-1 text-lg font-bold text-[#28543A]">
                            {listing.availableQuantity} kg
                          </p>
                        </div>

                        <div className="rounded-2xl bg-[#F5F6F0] p-3">
                          <p className="text-xs text-[#849184]">
                            {tr("Price per kg", "প্রতি কেজির দাম")}
                          </p>

                          <p className="mt-1 text-lg font-bold text-[#28543A]">
                            ৳{listing.pricePerKg}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#849184]">
                        <CalendarDays size={14} />
                        {tr("Harvest:", "ফসল সংগ্রহ:")}{" "}
                        {formatDate(listing.harvestDate)}
                      </div>

                      <div className="mt-6 flex gap-3 border-t border-[#EDF0E8] pt-5">
                        <button
                          onClick={() => openEditForm(listing)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#EEF4E9] px-4 py-3 text-sm font-semibold text-[#28543A] transition hover:bg-[#E0EBDD]"
                        >
                          <Pencil size={16} />
                          {tr("Edit", "সম্পাদনা")}
                        </button>

                        <button
                          onClick={() => handleDelete(listing._id)}
                          className="flex items-center justify-center gap-2 rounded-full bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={16} />
                          {tr("Delete", "মুছুন")}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Customer Bookings */}
          <div className="mt-16">
            <div className="mb-7">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
                {tr("Customer Orders", "ক্রেতার অর্ডার")}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#203B2B]">
                {tr("Booking Management", "বুকিং পরিচালনা")}
              </h2>

              <p className="mt-2 text-sm text-[#849184]">
                {tr(
                  "Review customer bookings and update their status.",
                  "ক্রেতার বুকিং দেখুন এবং বুকিংয়ের অবস্থা আপডেট করুন।"
                )}
              </p>
            </div>

            {loading ? (
              <div className="rounded-3xl border border-[#E5E8DE] bg-white p-8 text-center text-[#849184]">
                {tr("Loading bookings...", "বুকিং লোড হচ্ছে...")}
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#CDD9C8] bg-white px-6 py-14 text-center">
                <ShoppingBasket
                  size={42}
                  className="mx-auto text-[#78905D]"
                />

                <h3 className="mt-5 text-xl font-bold text-[#203B2B]">
                  {tr("No bookings yet", "এখনো কোনো বুকিং নেই")}
                </h3>

                <p className="mt-2 text-sm text-[#849184]">
                  {tr(
                    "Customer bookings will appear here.",
                    "ক্রেতাদের বুকিং এখানে দেখা যাবে।"
                  )}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-[#E5E8DE] bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-[#F3F5EF] text-xs uppercase tracking-wider text-[#748074]">
                      <tr>
                        <th className="px-6 py-5 font-bold">
                          {tr("Crop / Customer", "ফসল / ক্রেতা")}
                        </th>

                        <th className="px-6 py-5 font-bold">
                          {tr("Quantity", "পরিমাণ")}
                        </th>

                        <th className="px-6 py-5 font-bold">
                          {tr("Total", "মোট")}
                        </th>

                        <th className="px-6 py-5 font-bold">
                          {tr("Payment", "পেমেন্ট")}
                        </th>

                        <th className="px-6 py-5 font-bold">
                          {tr("Status", "অবস্থা")}
                        </th>

                        <th className="px-6 py-5 font-bold">
                          {tr("Action", "অ্যাকশন")}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#EDF0E8]">
                      {bookings.map((booking) => {
                        const customer =
                          booking.customer ||
                          booking.user ||
                          {};

                        const crop =
                          booking.listing ||
                          booking.crop ||
                          {};

                        const bookingId =
                          booking._id || booking.id;

                        return (
                          <tr
                            key={bookingId}
                            className="transition hover:bg-[#FAFBF8]"
                          >
                            <td className="px-6 py-5">
                              <p className="font-bold capitalize text-[#203B2B]">
                                {crop.cropName ||
                                  booking.cropName ||
                                  tr("Crop", "ফসল")}
                              </p>

                              <p className="mt-1 text-xs text-[#849184]">
                                {customer.name ||
                                  booking.customerName ||
                                  tr("Customer", "ক্রেতা")}
                              </p>

                              {(customer.phone || booking.phone) && (
                                <p className="mt-1 flex items-center gap-1 text-xs text-[#849184]">
                                  <Phone size={12} />
                                  {customer.phone || booking.phone}
                                </p>
                              )}
                            </td>

                            <td className="px-6 py-5 font-semibold text-[#536356]">
                              {booking.quantity} kg
                            </td>

                            <td className="px-6 py-5 font-bold text-[#28543A]">
                              ৳
                              {Number(
                                booking.totalPrice || 0
                              ).toLocaleString(
                                language === "bn" ? "bn-BD" : "en-US"
                              )}
                            </td>

                            <td className="px-6 py-5">
                              <span
                                className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${paymentStatusStyle(
                                  booking.paymentStatus || "unpaid"
                                )}`}
                              >
                                {booking.paymentStatus || "unpaid"}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(
                                  booking.status
                                )}`}
                              >
                                <StatusIcon status={booking.status} />
                                {booking.status}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              {booking.status === "pending" ? (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() =>
                                      handleBookingStatus(
                                        bookingId,
                                        "confirmed"
                                      )
                                    }
                                    className="rounded-full bg-green-50 px-3 py-2 text-xs font-bold text-green-700 transition hover:bg-green-100"
                                  >
                                    {tr("Confirm", "নিশ্চিত")}
                                  </button>

                                  <button
                                    onClick={() =>
                                      handleBookingStatus(
                                        bookingId,
                                        "cancelled"
                                      )
                                    }
                                    className="rounded-full bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                                  >
                                    {tr("Cancel", "বাতিল")}
                                  </button>
                                </div>
                              ) : booking.status === "confirmed" ? (
                                <button
                                  onClick={() =>
                                    handleBookingStatus(
                                      bookingId,
                                      "completed"
                                    )
                                  }
                                  className="rounded-full bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                                >
                                  {tr("Complete", "সম্পন্ন")}
                                </button>
                              ) : (
                                <span className="text-xs text-[#A0A99F]">
                                  {tr("No action", "কোনো অ্যাকশন নেই")}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CREATE / EDIT MODAL */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) {
              closeForm();
            }
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between bg-[#244B35] px-6 py-6 text-white sm:px-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8D59A]">
                  {tr("Farm Inventory", "খামারের ফসলের তালিকা")}
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  {editingId
                    ? tr("Edit Crop Listing", "ফসলের তথ্য সম্পাদনা")
                    : tr("Add New Crop", "নতুন ফসল যোগ করুন")}
                </h2>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-xl bg-white/10 p-2.5 transition hover:bg-white/20 disabled:opacity-50"
                aria-label={tr("Close form", "ফর্ম বন্ধ করুন")}
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="max-h-[75vh] space-y-5 overflow-y-auto p-6 sm:p-8"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#405343]">
                  {tr("Crop Name", "ফসলের নাম")} *
                </label>

                <input
                  name="cropName"
                  value={form.cropName}
                  onChange={handleInputChange}
                  placeholder={tr(
                    "e.g. Potato, Tomato, Rice",
                    "যেমন: আলু, টমেটো, ধান"
                  )}
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#78905D] focus:ring-2 focus:ring-[#78905D]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#405343]">
                  {tr("Description", "বিবরণ")}
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  rows="3"
                  maxLength={1000}
                  placeholder={tr(
                    "Describe your crop and its quality...",
                    "আপনার ফসল ও এর গুণগত মান সম্পর্কে লিখুন..."
                  )}
                  className="w-full resize-y rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#78905D] focus:ring-2 focus:ring-[#78905D]/15"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#405343]">
                    {tr("Estimated Quantity (kg)", "আনুমানিক পরিমাণ (কেজি)")} *
                  </label>

                  <input
                    type="number"
                    name="estimatedQuantity"
                    min="1"
                    step="1"
                    value={form.estimatedQuantity}
                    onChange={handleInputChange}
                    placeholder={tr("e.g. 100", "যেমন: ১০০")}
                    required
                    className="w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#78905D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#405343]">
                    {tr("Price per kg (৳)", "প্রতি কেজির মূল্য (৳)")} *
                  </label>

                  <input
                    type="number"
                    name="pricePerKg"
                    min="0.01"
                    step="0.01"
                    value={form.pricePerKg}
                    onChange={handleInputChange}
                    placeholder={tr("e.g. 35", "যেমন: ৩৫")}
                    required
                    className="w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#78905D]"
                  />
                </div>
              </div>

              {/* Actual Available Stock - Edit Only */}
              {editingId && (
                <div className="rounded-2xl border border-[#DCE5D8] bg-[#EEF4E9] p-5">
                  <label className="mb-2 block text-sm font-bold text-[#28543A]">
                    {tr("Actual Available Stock (kg)", "বর্তমানে উপলব্ধ মজুত (কেজি)")} *
                  </label>

                  <input
                    type="number"
                    name="availableQuantity"
                    min="0"
                    max={form.estimatedQuantity || undefined}
                    step="1"
                    value={form.availableQuantity}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#78905D]"
                  />

                  <p className="mt-2 text-xs leading-5 text-[#657267]">
                    {tr(
                      "Update the quantity currently available for new bookings.",
                      "নতুন বুকিংয়ের জন্য বর্তমানে উপলব্ধ পরিমাণ আপডেট করুন।"
                    )}
                    {" "}
                    {tr(
                      "This value cannot exceed your estimated harvest quantity.",
                      "এই পরিমাণ আনুমানিক ফসলের পরিমাণের বেশি হতে পারবে না।"
                    )}
                    {" "}
                    {tr(
                      "Existing reservations are also checked by the server.",
                      "সার্ভার বিদ্যমান বুকিংও যাচাই করবে।"
                    )}
                  </p>
                </div>
              )}

              {!editingId && (
                <div className="rounded-xl border border-[#DCE5D8] bg-[#F5F6F0] p-4">
                  <p className="text-sm font-semibold text-[#28543A]">
                    {tr("Initial Available Stock", "প্রাথমিক উপলব্ধ মজুত")}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#748074]">
                    {tr(
                      "Your available stock will initially be equal to your estimated harvest quantity. You can update the actual stock later after harvesting.",
                      "শুরুতে আপনার উপলব্ধ মজুতের পরিমাণ হবে আপনার আনুমানিক ফসলের পরিমাণের সমান। পরে প্রকৃত ফসল সংগ্রহের পর মজুত আপডেট করতে পারবেন।"
                    )}
                  </p>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#405343]">
                    {tr("Harvest Date", "ফসল সংগ্রহের তারিখ")} *
                  </label>

                  <input
                    type="date"
                    name="harvestDate"
                    value={form.harvestDate}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#78905D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#405343]">
                    {tr("Farm Location", "খামারের অবস্থান")} *
                  </label>

                  <input
                    name="location"
                    value={form.location}
                    onChange={handleInputChange}
                    placeholder={tr(
                      "e.g. Rangpur, Bangladesh",
                      "যেমন: রংপুর, বাংলাদেশ"
                    )}
                    maxLength={150}
                    required
                    className="w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#78905D]"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#405343]">
                  {tr("Upload Crop Image (Optional)", "ফসলের ছবি আপলোড করুন (ঐচ্ছিক)")}
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[#EEF4E9] file:px-4 file:py-2.5 file:font-semibold file:text-[#28543A]"
                />

                <p className="mt-2 text-xs text-[#849184]">
                  {tr(
                    "Choose JPG, PNG, or WEBP. Maximum file size: 5 MB.",
                    "JPG, PNG অথবা WEBP ছবি নির্বাচন করুন। সর্বোচ্চ সাইজ: ৫ MB।"
                  )}
                </p>

                {imagePreview && (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5D8] bg-[#F5F6F0] p-3">
                    <p className="mb-2 text-xs font-semibold text-[#536356]">
                      {tr("Image Preview", "ছবির Preview")}
                    </p>

                    <img
                      src={imagePreview}
                      alt="Crop preview"
                      className="h-48 w-full rounded-xl object-cover"
                    />

                    {selectedImage && (
                      <p className="mt-2 truncate text-xs text-[#748074]">
                        {selectedImage.name}
                      </p>
                    )}
                  </div>
                )}

                <details className="mt-4 rounded-xl border border-[#E5E8DE] p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-[#405343]">
                    {tr("Or use an image URL", "অথবা Image URL ব্যবহার করুন")}
                  </summary>

                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/crop-image.jpg"
                    className="mt-3 w-full rounded-xl border border-[#DCE5D8] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#78905D]"
                  />

                  <p className="mt-2 text-xs text-[#849184]">
                    {tr(
                      "If you upload a file, it will be used instead of this URL.",
                      "ছবি Upload করলে এই URL-এর পরিবর্তে Upload করা ছবিটি ব্যবহৃত হবে।"
                    )}
                  </p>
                </details>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#E5E8DE] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-full border border-[#D8E1D4] bg-white px-6 py-3 font-semibold text-[#536356] transition hover:bg-[#F0F4EB] disabled:opacity-50"
                >
                  {tr("Cancel", "বাতিল")}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#28543A] px-7 py-3 font-semibold text-white transition hover:bg-[#1D432D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    tr("Saving...", "সংরক্ষণ হচ্ছে...")
                  ) : (
                    <>
                      <Save size={17} />
                      {editingId
                        ? tr("Save Changes", "পরিবর্তন সংরক্ষণ")
                        : tr("Create Listing", "তালিকা তৈরি করুন")}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default FarmerDashboard;
