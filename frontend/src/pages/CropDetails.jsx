
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  CalendarDays,
  Leaf,
  ShoppingBasket,
  UserCircle,
  CheckCircle2,
  AlertCircle,
  Minus,
  Plus,
  Sprout,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const BACKEND_URL = (api.defaults.baseURL || "http://localhost:5000/api")
  .replace(/\/api\/?$/, "");

function getImageUrl(image) {
  if (!image) return "";

  const value = String(image).trim();

  if (!value) return "";

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:")
  ) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${BACKEND_URL}${value}`;
  }

  return `${BACKEND_URL}/${value}`;
}

function CropDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";

  const [crop, setCrop] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const translateMessage = (message) => {
    if (!bn || !message) return message;

    const translations = {
      "This crop is not available or may have been removed.":
        "এই ফসলটি বর্তমানে পাওয়া যাচ্ছে না অথবা সরিয়ে ফেলা হয়েছে।",
      "Unable to load crop details. Please try again.":
        "ফসলের বিস্তারিত তথ্য লোড করা যাচ্ছে না। আবার চেষ্টা করুন।",
      "Only customers can book crops.":
        "শুধুমাত্র ক্রেতারাই ফসল বুক করতে পারবেন।",
      "This crop is currently out of stock.":
        "এই ফসলটি বর্তমানে স্টকে নেই।",
      "Please select a valid quantity.":
        "অনুগ্রহ করে সঠিক পরিমাণ নির্বাচন করুন।",
      "Booking failed. Please check the available stock and try again.":
        "বুকিং ব্যর্থ হয়েছে। উপলব্ধ স্টক যাচাই করে আবার চেষ্টা করুন।",
      "Booking created successfully. You can complete payment from your dashboard.":
        "বুকিং সফল হয়েছে। আপনার ড্যাশবোর্ড থেকে পেমেন্ট সম্পন্ন করতে পারবেন।",
      "This crop is currently unavailable.":
        "এই ফসলটি বর্তমানে পাওয়া যাচ্ছে না।",
    };

    return translations[message] || message;
  };

  useEffect(() => {
    fetchCrop();
  }, [id]);

  useEffect(() => {
    setImageFailed(false);
    setQuantity(1);
    setSuccess("");
    setError("");
  }, [id]);

  // Fetch crop details.
  // quiet=true refreshes data without clearing booking messages.
  const fetchCrop = async (quiet = false) => {
    if (!quiet) {
      setLoading(true);
      setError("");
    }

    try {
      const response = await api.get("/listings");

      const listings = Array.isArray(response.data.listings)
        ? response.data.listings
        : Array.isArray(response.data)
          ? response.data
          : [];

      const foundCrop = listings.find((item) => item._id === id);

      if (!foundCrop) {
        if (!quiet) {
          setCrop(null);
          setError(
            translateMessage(
              "This crop is not available or may have been removed."
            )
          );
        }
        return;
      }

      setCrop(foundCrop);

      setQuantity((previousQuantity) => {
        const stock = Number(foundCrop.availableQuantity) || 0;

        if (stock <= 0) return 1;

        return Math.max(1, Math.min(previousQuantity, stock));
      });
    } catch (err) {
      if (!quiet) {
        setCrop(null);
        setError(
          translateMessage(
            err.response?.data?.message ||
              "Unable to load crop details. Please try again."
          )
        );
      }
    } finally {
      if (!quiet) {
        setLoading(false);
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return bn ? "উল্লেখ নেই" : "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return bn ? "উল্লেখ নেই" : "Not specified";
    }

    return parsedDate.toLocaleDateString(bn ? "bn-BD" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const availableStock = Number(crop?.availableQuantity) || 0;
  const pricePerKg = Number(crop?.pricePerKg) || 0;
  const imageUrl = getImageUrl(crop?.image);

  const updateQuantity = (value) => {
    if (!crop) return;

    setSuccess("");
    setError("");

    const parsedValue = Math.floor(Number(value));

    if (!Number.isFinite(parsedValue)) return;

    const safeQuantity = Math.max(
      1,
      Math.min(parsedValue, availableStock)
    );

    setQuantity(safeQuantity);
  };

  // Create booking and redirect customer to checkout.
  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.role !== "customer") {
      setError(translateMessage("Only customers can book crops."));
      return;
    }

    if (!crop || availableStock <= 0) {
      setError(
        translateMessage("This crop is currently out of stock.")
      );
      return;
    }

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > availableStock
    ) {
      setError(
        translateMessage("Please select a valid quantity.")
      );
      return;
    }

    setBookingLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/bookings", {
        listingId: crop._id,
        quantity: Number(quantity),
      });

      // Try to get the new booking ID from the API response.
      const responseData = response.data || {};

      let bookingId =
        responseData.booking?._id ||
        responseData.data?.booking?._id ||
        responseData.data?._id ||
        responseData.bookingId ||
        responseData._id;

      // Fallback: find the newly created booking in customer history.
      if (!bookingId) {
        const historyResponse = await api.get("/bookings/my-bookings");

        const bookings =
          historyResponse.data.bookings ||
          historyResponse.data ||
          [];

        const matchingBookings = Array.isArray(bookings)
          ? bookings.filter(
              (booking) =>
                booking.listing?._id === crop._id ||
                booking.listing === crop._id
            )
          : [];

        matchingBookings.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

        const newBooking = matchingBookings.find(
          (booking) =>
            Number(booking.quantity) === Number(quantity) &&
            booking.paymentStatus !== "paid"
        );

        bookingId = newBooking?._id;
      }

      if (!bookingId) {
        setSuccess(
          translateMessage(
            responseData.message ||
              "Booking created successfully. You can complete payment from your dashboard."
          )
        );

        await fetchCrop(true);
        setQuantity(1);
        return;
      }

      // Refresh available crop stock.
      await fetchCrop(true);

      // Open the checkout page for this booking.
      navigate(`/checkout/${bookingId}`);
    } catch (err) {
      const bookingError =
        err.response?.data?.message ||
        "Booking failed. Please check the available stock and try again.";

      setError(translateMessage(bookingError));

      // Refresh stock quietly. Keep the booking error visible.
      await fetchCrop(true);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F4] px-5">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#DCE8D7] border-t-[#28543A]" />
          <p className="mt-5 font-medium text-[#657267]">
            {bn ? "ফসলের তথ্য লোড হচ্ছে..." : "Loading crop details..."}
          </p>
        </div>
      </main>
    );
  }

  if (!crop) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F4] px-5">
        <div className="max-w-md rounded-3xl border border-[#E5E8DE] bg-white p-10 text-center shadow-sm">
          <AlertCircle className="mx-auto text-[#B78A36]" size={45} />

          <h2 className="mt-5 text-2xl font-bold text-[#203B2B]">
            {bn ? "ফসল পাওয়া যায়নি" : "Crop Not Found"}
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#748074]">
            {error ||
              (bn
                ? "এই ফসলটি বর্তমানে পাওয়া যাচ্ছে না।"
                : "This crop is currently unavailable.")}
          </p>

          <Link
            to="/crops"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#28543A] px-6 py-3 font-semibold text-white hover:bg-[#1D432D]"
          >
            <ArrowLeft size={17} />
            {bn ? "ফসল দেখুন" : "Browse Crops"}
          </Link>
        </div>
      </main>
    );
  }

  const isFarmer = user?.role === "farmer";

  const farmerId =
    typeof crop.farmer === "object"
      ? crop.farmer?._id
      : crop.farmer;

  const currentUserId = user?.id || user?._id;

  const isOwnCrop =
    isFarmer &&
    farmerId &&
    currentUserId &&
    farmerId.toString() === currentUserId.toString();

  return (
    <main className="min-h-screen bg-[#FAF9F4]">

      {/* Page Header */}
      <section className="bg-[#244B35] px-5 py-10 text-white sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/crops"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/75 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            {bn ? "ফসলের তালিকায় ফিরে যান" : "Back to Browse Crops"}
          </Link>

          <div className="mt-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-[#E8D59A]">
              <Leaf size={15} />
              {bn ? "স্থানীয় খামার থেকে তাজা ফসল" : "Fresh from Local Farms"}
            </div>

            <h1 className="mt-4 text-4xl font-bold capitalize sm:text-5xl">
              {crop.cropName}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm text-white/70">
              <MapPin size={17} />
              {crop.location}
            </p>
          </div>
        </div>
      </section>

      {/* Main Details */}
      <section className="px-5 py-12 sm:px-8 lg:px-16 lg:py-16">
        <div className="mx-auto grid max-w-7xl items-start gap-9 lg:grid-cols-5">

          {/* Crop Image and Information */}
          <div className="space-y-8 lg:col-span-3">

            {/* Crop Image */}
            <div className="overflow-hidden rounded-[2rem] border-[6px] border-white bg-[#E8EDE3] shadow-lg shadow-[#314D35]/10">
              {imageUrl && !imageFailed ? (
                <img
                  src={imageUrl}
                  alt={crop.cropName}
                  className="h-[320px] w-full object-cover sm:h-[470px]"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <div className="flex h-[320px] flex-col items-center justify-center gap-4 text-[#78905D] sm:h-[470px]">
                  <Sprout size={75} strokeWidth={1.2} />
                  <p className="font-medium">
                    {bn ? "খামারের তাজা ফসল" : "Farm Fresh Produce"}
                  </p>
                </div>
              )}
            </div>

            {/* About Harvest */}
            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-7 sm:p-9">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
                {bn ? "এই ফসল সম্পর্কে" : "About This Harvest"}
              </p>

              <h2 className="mt-3 text-2xl font-bold capitalize text-[#203B2B]">
                {bn
                  ? `খামার থেকে তাজা ${crop.cropName}`
                  : `Fresh ${crop.cropName} from the Farm`}
              </h2>

              <p className="mt-5 leading-8 text-[#748074]">
                {crop.description ||
                  (bn
                    ? "এই ফসলটি AgriLink-এ সরাসরি একজন স্থানীয় কৃষক তালিকাভুক্ত করেছেন। উপলব্ধ পরিমাণ দেখুন এবং আপনার পছন্দের ফসল বুক করুন।"
                    : "This crop is listed directly by a local farmer on AgriLink. Explore the available quantity and reserve your harvest.")}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl bg-[#F5F6F0] p-4">
                  <div className="rounded-xl bg-[#E7F0E2] p-3 text-[#47754A]">
                    <CalendarDays size={22} />
                  </div>

                  <div>
                    <p className="text-xs text-[#849184]">
                      {bn ? "সম্ভাব্য ফসল সংগ্রহ" : "Expected Harvest"}
                    </p>

                    <p className="mt-1 text-sm font-bold text-[#28543A]">
                      {formatDate(crop.harvestDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-[#F5F6F0] p-4">
                  <div className="rounded-xl bg-[#E7F0E2] p-3 text-[#47754A]">
                    <ShoppingBasket size={22} />
                  </div>

                  <div>
                    <p className="text-xs text-[#849184]">
                      {bn ? "উপলব্ধ স্টক" : "Available Stock"}
                    </p>

                    <p className="mt-1 text-sm font-bold text-[#28543A]">
                      {availableStock} kg
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Farmer Information */}
            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-7 sm:p-9">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
                {bn ? "কৃষকের তথ্য" : "Farmer Information"}
              </p>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4E9] text-[#47754A]">
                  <UserCircle size={30} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#203B2B]">
                    {crop.farmer?.name ||
                      (bn ? "স্থানীয় কৃষক" : "Local Farmer")}
                  </h3>

                  <p className="mt-1 text-sm text-[#849184]">
                    {bn ? "AgriLink কৃষক" : "AgriLink Farmer"}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3 border-t border-[#EDF0E8] pt-5 text-sm text-[#748074]">
                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-[#78905D]"
                />

                <span>
                  {crop.farmer?.address || crop.location}
                </span>
              </div>
            </div>
          </div>

          {/* Booking Panel */}
          <aside className="lg:col-span-2">
            <div className="sticky top-28 rounded-3xl border border-[#E5E8DE] bg-white p-7 shadow-lg shadow-[#314D35]/5 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold uppercase tracking-[0.15em] text-[#78905D]">
                  {bn ? "ফসলের দাম" : "Harvest Price"}
                </p>

                <span className="rounded-full bg-[#EEF4E9] px-3 py-1.5 text-xs font-semibold text-[#47754A]">
                  <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#6B9B53]" />
                  {availableStock > 0
                    ? bn ? "উপলব্ধ" : "Available"
                    : bn ? "স্টক শেষ" : "Sold Out"}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-5xl font-bold tracking-tight text-[#28543A]">
                  ৳{pricePerKg}
                </span>

                <span className="text-sm text-[#849184]">
                  / {bn ? "কেজি" : "kg"}
                </span>
              </div>

              <div className="my-7 border-t border-[#EDF0E8]" />

              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#536356]">
                  {bn ? "উপলব্ধ পরিমাণ" : "Available Quantity"}
                </span>

                <span className="font-bold text-[#28543A]">
                  {availableStock} kg
                </span>
              </div>

              {availableStock > 0 && (
                <>
                  {/* Quantity Selector */}
                  <div className="mt-8">
                    <label className="mb-3 block text-sm font-bold text-[#203B2B]">
                      {bn ? "পরিমাণ নির্বাচন করুন (কেজি)" : "Select Quantity (kg)"}
                    </label>

                    <div className="flex items-center justify-between rounded-2xl border border-[#DCE5D8] bg-[#FAFBF8] p-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(quantity - 1)}
                        disabled={quantity <= 1 || bookingLoading}
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#28543A] shadow-sm transition hover:bg-[#EEF4E9] disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={bn ? "পরিমাণ কমান" : "Decrease quantity"}
                      >
                        <Minus size={18} />
                      </button>

                      <input
                        type="number"
                        min="1"
                        max={availableStock}
                        step="1"
                        value={quantity}
                        disabled={bookingLoading}
                        onChange={(e) => {
                          const value = e.target.value;

                          if (value === "") {
                            setQuantity("");
                            return;
                          }

                          updateQuantity(value);
                        }}
                        onBlur={() => {
                          if (
                            quantity === "" ||
                            !Number.isSafeInteger(quantity)
                          ) {
                            setQuantity(1);
                          }
                        }}
                        className="w-24 bg-transparent text-center text-xl font-bold text-[#28543A] outline-none disabled:opacity-60"
                      />

                      <button
                        type="button"
                        onClick={() => updateQuantity(quantity + 1)}
                        disabled={
                          quantity >= availableStock || bookingLoading
                        }
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#28543A] shadow-sm transition hover:bg-[#EEF4E9] disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={bn ? "পরিমাণ বাড়ান" : "Increase quantity"}
                      >
                        <Plus size={18} />
                      </button>
                    </div>

                    <p className="mt-2 text-xs text-[#849184]">
                      {bn ? "সর্বোচ্চ উপলব্ধ:" : "Maximum available:"} {availableStock} kg
                    </p>
                  </div>

                  {/* Price Calculation */}
                  <div className="mt-7 rounded-2xl bg-[#F0F4EB] p-5">
                    <div className="flex justify-between text-sm text-[#748074]">
                      <span>
                        ৳{pricePerKg} × {quantity || 0} kg
                      </span>

                      <span className="font-semibold text-[#28543A]">
                        ৳
                        {(
                          pricePerKg * (Number(quantity) || 0)
                        ).toLocaleString(bn ? "bn-BD" : "en-BD")}
                      </span>
                    </div>

                    <div className="my-4 border-t border-[#DCE5D8]" />

                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#203B2B]">
                        {bn ? "মোট মূল্য" : "Total Price"}
                      </span>

                      <span className="text-2xl font-bold text-[#28543A]">
                        ৳
                        {(
                          pricePerKg * (Number(quantity) || 0)
                        ).toLocaleString(bn ? "bn-BD" : "en-BD")}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Success Message */}
              {success && (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                  <CheckCircle2
                    className="mt-0.5 shrink-0"
                    size={19}
                  />

                  <span>{success}</span>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle
                    className="mt-0.5 shrink-0"
                    size={19}
                  />

                  <span>{error}</span>
                </div>
              )}

              {/* Booking Button */}
              {availableStock > 0 ? (
                isOwnCrop ? (
                  <Link
                    to="/farmer-dashboard"
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#EEF4E9] px-6 py-4 font-bold text-[#28543A] transition hover:bg-[#E2ECDC]"
                  >
                    {bn ? "আপনার তালিকা পরিচালনা করুন" : "Manage Your Listing"}
                    <ArrowRight size={18} />
                  </Link>
                ) : isFarmer ? (
                  <p className="mt-7 rounded-2xl bg-[#F5F6F0] p-4 text-center text-sm text-[#748074]">
                    {bn
                      ? "কৃষক অ্যাকাউন্ট থেকে ফসল বুক করা যাবে না।"
                      : "Farmer accounts cannot book crops."}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleBooking}
                    disabled={
                      bookingLoading ||
                      !Number.isSafeInteger(quantity) ||
                      quantity < 1 ||
                      quantity > availableStock
                    }
                    className="mt-7 flex w-full items-center justify-center gap-3 rounded-full bg-[#28543A] px-6 py-4 font-bold text-white shadow-lg shadow-green-900/15 transition hover:-translate-y-0.5 hover:bg-[#1D432D] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {bookingLoading
                      ? bn
                        ? "বুকিং প্রক্রিয়াধীন..."
                        : "Processing Booking..."
                      : isAuthenticated
                        ? bn
                          ? "ফসলটি আগাম বুক করুন"
                          : "Pre-book This Harvest"
                        : bn
                          ? "বুক করতে লগইন করুন"
                          : "Login to Pre-book"}

                    {!bookingLoading && (
                      <ArrowRight size={19} />
                    )}
                  </button>
                )
              ) : (
                <p className="mt-7 rounded-2xl bg-[#FFF4E6] p-4 text-center text-sm font-semibold text-[#A66D25]">
                  {bn
                    ? "এই ফসলটির স্টক বর্তমানে শেষ।"
                    : "This crop is currently sold out."}
                </p>
              )}

              <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-[#849184]">
                <CheckCircle2
                  size={15}
                  className="text-[#78905D]"
                />
                {bn
                  ? "স্থানীয় কৃষকদের সঙ্গে সরাসরি সংযোগ"
                  : "Direct connection with local farmers"}
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-5 pb-16 sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 rounded-3xl bg-[#EAF0E3] p-7 text-center sm:flex-row sm:p-9 sm:text-left">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white p-3 text-[#47754A]">
              <Sprout size={27} />
            </div>

            <div>
              <h3 className="font-bold text-[#28543A]">
                {bn ? "বাংলাদেশের কৃষকদের সহায়তা করুন" : "Support Bangladesh's Farmers"}
              </h3>

              <p className="mt-1 text-sm text-[#748074]">
                {bn
                  ? "প্রতিটি বুকিং সরাসরি সংযোগ তৈরি করে।"
                  : "Every booking creates a direct connection."}
              </p>
            </div>
          </div>

          <Link
            to="/crops"
            className="inline-flex items-center gap-2 rounded-full bg-[#28543A] px-6 py-3 font-semibold text-white transition hover:bg-[#1D432D]"
          >
            {bn ? "আরও ফসল দেখুন" : "Explore More Crops"}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default CropDetails;
