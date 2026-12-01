
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBasket,
  Package,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  CalendarDays,
  ArrowRight,
  RefreshCw,
  Leaf,
  Sprout,
  UserCircle,
  Phone,
  AlertCircle,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function CustomerDashboard() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const translateMessage = (message) => {
    if (!bn || !message) return message;

    const translations = {
      "Unable to load your booking history.":
        "আপনার বুকিংয়ের ইতিহাস লোড করা যাচ্ছে না।",
    };

    return translations[message] || message;
  };

  // FETCH CUSTOMER BOOKINGS
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/bookings/my-bookings");

      setBookings(
        response.data.bookings ||
          response.data ||
          []
      );
    } catch (err) {
      setError(
        translateMessage(
          err.response?.data?.message ||
            "Unable to load your booking history."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [bn]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // DASHBOARD STATISTICS
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  );

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed"
  );

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "cancelled"
  );

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  );

  const totalSpent = bookings
    .filter((booking) => booking.status !== "cancelled")
    .reduce(
      (sum, booking) => sum + Number(booking.totalPrice || 0),
      0
    );

  const totalQuantity = bookings
    .filter((booking) => booking.status !== "cancelled")
    .reduce(
      (sum, booking) => sum + Number(booking.quantity || 0),
      0
    );

  // FILTER BOOKINGS
  const filteredBookings = bookings.filter((booking) => {
    if (filter === "all") return true;
    return booking.status === filter;
  });

  // HELPER FUNCTIONS
  const formatDate = (date) => {
    if (!date) return bn ? "উল্লেখ নেই" : "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return bn ? "উল্লেখ নেই" : "Not specified";
    }

    return parsedDate.toLocaleDateString(
      bn ? "bn-BD" : "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString(
      bn ? "bn-BD" : "en-BD"
    );
  };

  const translateStatus = (status) => {
    if (!status) return bn ? "উল্লেখ নেই" : "Not specified";
    if (!bn) return status;

    const statuses = {
      pending: "অপেক্ষমাণ",
      confirmed: "নিশ্চিত",
      cancelled: "বাতিল",
      completed: "সম্পন্ন",
      paid: "পরিশোধিত",
      unpaid: "অপরিশোধিত",
      failed: "ব্যর্থ",
      refunded: "ফেরত দেওয়া হয়েছে",
    };

    return statuses[status.toLowerCase()] || status;
  };

  const translatePaymentMethod = (method) => {
    if (!method) return "";

    const formatted = method
      .replace("_demo", "")
      .toUpperCase();

    if (!bn) return formatted;

    const methods = {
      BKASH: "বিকাশ",
      NAGAD: "নগদ",
      CARD: "কার্ড",
    };

    return methods[formatted] || formatted;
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

  const paymentStatusStyle = (status) => {
    const styles = {
      paid: "bg-green-50 text-green-700 border-green-200",
      unpaid: "bg-amber-50 text-amber-700 border-amber-200",
      failed: "bg-red-50 text-red-700 border-red-200",
      refunded: "bg-blue-50 text-blue-700 border-blue-200",
    };

    return styles[status] || styles.unpaid;
  };

  const StatusIcon = ({ status }) => {
    if (status === "confirmed") return <CheckCircle2 size={15} />;
    if (status === "cancelled") return <XCircle size={15} />;
    if (status === "completed") return <CheckCircle2 size={15} />;
    return <Clock size={15} />;
  };

  // DASHBOARD STATISTICS CARDS
  const statistics = [
    {
      title: bn ? "মোট বুকিং" : "Total Bookings",
      value: totalBookings,
      subtitle: bn ? "সকল বুকিং অনুরোধ" : "All booking requests",
      icon: ShoppingBasket,
      color: "bg-[#EEF4E9] text-[#47754A]",
    },
    {
      title: bn ? "অপেক্ষমাণ অনুরোধ" : "Pending Requests",
      value: pendingBookings.length,
      subtitle: bn ? "কৃষকের উত্তরের অপেক্ষায়" : "Awaiting farmer response",
      icon: Clock,
      color: "bg-[#F9F1DF] text-[#A47D32]",
    },
    {
      title: bn ? "নিশ্চিত বুকিং" : "Confirmed Bookings",
      value: confirmedBookings.length,
      subtitle: bn ? "কৃষক কর্তৃক গৃহীত" : "Accepted by farmers",
      icon: CheckCircle2,
      color: "bg-[#EAF2E8] text-[#47754A]",
    },
    {
      title: bn ? "মোট বুকিং মূল্য" : "Total Booking Value",
      value: `৳${formatMoney(totalSpent)}`,
      subtitle: bn
        ? "বাতিল করা বুকিং বাদে"
        : "Excluding cancelled bookings",
      icon: Wallet,
      color: "bg-[#F9EFE6] text-[#A87945]",
    },
  ];

  const overviewItems = [
    {
      label: bn ? "অপেক্ষমাণ" : "Pending",
      count: pendingBookings.length,
      color: "bg-[#FBF3DF]",
      text: "text-[#A47D32]",
    },
    {
      label: bn ? "নিশ্চিত" : "Confirmed",
      count: confirmedBookings.length,
      color: "bg-[#EAF2E8]",
      text: "text-[#47754A]",
    },
    {
      label: bn ? "সম্পন্ন" : "Completed",
      count: completedBookings.length,
      color: "bg-[#EEF0F8]",
      text: "text-[#6275A1]",
    },
    {
      label: bn ? "বাতিল" : "Cancelled",
      count: cancelledBookings.length,
      color: "bg-[#FFF0EF]",
      text: "text-[#C43D35]",
    },
  ];

  const filterOptions = [
    { value: "all", label: bn ? "সব বুকিং" : "All Bookings" },
    { value: "pending", label: bn ? "অপেক্ষমাণ" : "Pending" },
    { value: "confirmed", label: bn ? "নিশ্চিত" : "Confirmed" },
    { value: "completed", label: bn ? "সম্পন্ন" : "Completed" },
    { value: "cancelled", label: bn ? "বাতিল" : "Cancelled" },
  ];

  return (
    <main className="min-h-screen bg-[#FAF9F4]">

      {/* Dashboard Hero */}
      <section className="relative overflow-hidden bg-[#244B35] px-5 py-12 text-white sm:px-8 lg:px-16 lg:py-16">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#78905D]/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#D5C38A]/10 blur-3xl" />

        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-[#E8D59A]">
              <ShoppingBasket size={17} />
              {bn ? "ক্রেতার ড্যাশবোর্ড" : "Customer Workspace"}
            </div>

            <h1 className="mt-5 text-3xl font-bold sm:text-5xl">
              {bn ? "স্বাগতম, " : "Welcome, "}
              {user?.name?.split(" ")[0] || (bn ? "ক্রেতা" : "Customer")}!
            </h1>

            <p className="mt-4 max-w-xl leading-7 text-white/75">
              {bn
                ? "আপনার তাজা ফসল সংগ্রহের যাত্রা এখান থেকেই শুরু। আপনার বুকিংয়ের তথ্য দেখুন এবং স্থানীয় কৃষকদের সঙ্গে যুক্ত থাকুন।"
                : "Your fresh harvest journey starts here. Keep track of your bookings and stay connected with local farmers."}
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-white/70">
              <MapPin size={16} />
              {user?.address || "Bangladesh"}
            </div>
          </div>

          <Link
            to="/crops"
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#E8D59A] px-7 py-4 font-bold text-[#29462F] shadow-lg transition hover:-translate-y-1 hover:bg-white"
          >
            <ShoppingBasket size={20} />
            {bn ? "তাজা ফসল দেখুন" : "Explore Fresh Crops"}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">

        {/* Error Message */}
        {error && (
          <div className="mb-7 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#849184]">
                      {stat.title}
                    </p>

                    <p className="mt-3 text-3xl font-bold text-[#203B2B]">
                      {stat.value}
                    </p>
                  </div>

                  <div className={`rounded-2xl p-4 ${stat.color}`}>
                    <Icon size={25} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-[#849184]">
                  {stat.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        {/* Booking Overview */}
        <section className="mt-12 rounded-3xl border border-[#E5E8DE] bg-white p-7 shadow-sm sm:p-9">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
                {bn ? "আপনার কেনাকাটার সারসংক্ষেপ" : "Your Shopping Overview"}
              </p>

              <h2 className="mt-3 text-2xl font-bold text-[#203B2B]">
                {bn ? "আপনার ফসল সংগ্রহের কার্যক্রম" : "Your Harvest Activity"}
              </h2>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-[#EEF4E9] px-5 py-4">
              <div className="rounded-xl bg-white p-3 text-[#47754A]">
                <Package size={24} />
              </div>

              <div>
                <p className="text-xs text-[#849184]">
                  {bn ? "সংরক্ষিত ফসলের পরিমাণ" : "Reserved Quantity"}
                </p>

                <p className="mt-1 text-xl font-bold text-[#28543A]">
                  {formatMoney(totalQuantity)} kg
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {overviewItems.map((item) => (
              <div
                key={item.label}
                className={`rounded-2xl p-5 ${item.color}`}
              >
                <p className={`text-sm font-medium ${item.text}`}>
                  {item.label}
                </p>

                <p className={`mt-2 text-3xl font-bold ${item.text}`}>
                  {item.count}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Booking History */}
        <section className="mt-14">
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
                {bn ? "অর্ডার পরিচালনা" : "Order Management"}
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#203B2B]">
                {bn ? "আমার বুকিংয়ের ইতিহাস" : "My Booking History"}
              </h2>

              <p className="mt-2 text-sm text-[#849184]">
                {bn
                  ? "আপনার বুকিং এবং সেগুলোর বর্তমান অবস্থা দেখুন।"
                  : "Follow your reservations and their current status."}
              </p>
            </div>

            <button
              onClick={fetchBookings}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-[#D8E1D4] bg-white px-5 py-3 text-sm font-semibold text-[#28543A] transition hover:bg-[#EEF4E9] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              {bn ? "রিফ্রেশ করুন" : "Refresh"}
            </button>
          </div>

          {/* Filters */}
          <div className="mb-7 flex flex-wrap gap-2">
            {filterOptions.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  filter === item.value
                    ? "bg-[#28543A] text-white shadow-md shadow-green-900/10"
                    : "border border-[#DCE5D8] bg-white text-[#687668] hover:bg-[#EEF4E9]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Booking List */}
          <div className="space-y-5">
            {loading ? (
              [1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-52 animate-pulse rounded-3xl bg-[#E8EDE3]"
                />
              ))
            ) : filteredBookings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#CDD9C8] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EEF4E9] text-[#78905D]">
                  <ShoppingBasket size={38} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#203B2B]">
                  {filter === "all"
                    ? bn
                      ? "এখনো কোনো বুকিং নেই"
                      : "No bookings yet"
                    : bn
                      ? `কোনো ${translateStatus(filter)} বুকিং নেই`
                      : `No ${filter} bookings`}
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#849184]">
                  {filter === "all"
                    ? bn
                      ? "স্থানীয় কৃষকদের কাছ থেকে তাজা ফসল খুঁজুন এবং আপনার প্রথম ফসল বুক করুন।"
                      : "Discover fresh produce from local farmers and reserve your first harvest."
                    : bn
                      ? "এই মুহূর্তে এই অবস্থার কোনো বুকিং নেই।"
                      : "There are no bookings with this status at the moment."}
                </p>

                {filter === "all" && (
                  <Link
                    to="/crops"
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#28543A] px-6 py-3 font-semibold text-white transition hover:bg-[#1D432D]"
                  >
                    {bn ? "তাজা ফসল দেখুন" : "Explore Fresh Crops"}
                    <ArrowRight size={18} />
                  </Link>
                )}
              </div>
            ) : (
              filteredBookings.map((booking) => {
                const paymentStatus = booking.paymentStatus || "unpaid";

                const canPay =
                  paymentStatus !== "paid" &&
                  paymentStatus !== "refunded" &&
                  booking.status !== "cancelled" &&
                  booking.status !== "completed";

                return (
                  <article
                    key={booking._id}
                    className="overflow-hidden rounded-3xl border border-[#E5E8DE] bg-white shadow-sm transition hover:shadow-lg"
                  >
                    <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">

                      <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EEF4E9] text-[#47754A]">
                          <Leaf size={32} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-xl font-bold capitalize text-[#203B2B]">
                              {booking.cropName ||
                                booking.listing?.cropName ||
                                (bn ? "খামারের পণ্য" : "Farm Produce")}
                            </h3>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${statusStyle(booking.status)}`}
                            >
                              <StatusIcon status={booking.status} />
                              {translateStatus(booking.status)}
                            </span>
                          </div>

                          <div className="mt-4 grid gap-3 text-sm text-[#748074] sm:grid-cols-2">
                            <p className="flex items-center gap-2">
                              <Package size={16} className="text-[#78905D]" />
                              {bn ? "পরিমাণ:" : "Quantity:"}{" "}
                              {formatMoney(booking.quantity)} kg
                            </p>

                            <p className="flex items-center gap-2">
                              <CalendarDays size={16} className="text-[#78905D]" />
                              {bn ? "বুকিংয়ের তারিখ:" : "Booked:"}{" "}
                              {formatDate(booking.createdAt)}
                            </p>

                            <p className="flex items-center gap-2">
                              <UserCircle size={16} className="text-[#78905D]" />
                              {bn ? "কৃষক:" : "Farmer:"}{" "}
                              {booking.farmer?.name ||
                                (bn ? "স্থানীয় কৃষক" : "Local Farmer")}
                            </p>

                            <p className="flex items-center gap-2">
                              <MapPin size={16} className="text-[#78905D]" />
                              {booking.listing?.location ||
                                booking.farmer?.address ||
                                "Bangladesh"}
                            </p>
                          </div>

                          {booking.farmer?.phone && (
                            <p className="mt-3 flex items-center gap-2 text-xs text-[#849184]">
                              <Phone size={14} />
                              {bn ? "কৃষকের যোগাযোগ:" : "Farmer Contact:"}{" "}
                              {booking.farmer.phone}
                            </p>
                          )}

                          {/* Payment Status */}
                          <div className="mt-5 flex flex-wrap items-center gap-3">
                            <span
                              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold capitalize ${paymentStatusStyle(paymentStatus)}`}
                            >
                              {paymentStatus === "paid" ? (
                                <ShieldCheck size={15} />
                              ) : paymentStatus === "refunded" ? (
                                <CheckCircle2 size={15} />
                              ) : (
                                <CreditCard size={15} />
                              )}

                              {bn ? "পেমেন্ট:" : "Payment:"}{" "}
                              {translateStatus(paymentStatus)}
                            </span>

                            {booking.paymentMethod && (
                              <span className="text-xs text-[#849184]">
                                {bn ? "পদ্ধতি:" : "Method:"}{" "}
                                {translatePaymentMethod(booking.paymentMethod)}
                              </span>
                            )}
                          </div>

                          {booking.transactionId && (
                            <p className="mt-2 break-all text-xs text-[#849184]">
                              {bn ? "ট্রানজ্যাকশন আইডি:" : "Transaction ID:"}{" "}
                              {booking.transactionId}
                            </p>
                          )}

                          {paymentStatus === "refunded" && (
                            <p className="mt-2 text-xs font-medium text-blue-700">
                              {bn
                                ? "আপনার ডেমো পেমেন্ট ফেরত দেওয়া হয়েছে বলে চিহ্নিত করা হয়েছে।"
                                : "Your demo payment has been marked as refunded."}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-4 border-t border-[#EDF0E8] pt-5 lg:min-w-48 lg:items-end lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                        <div className="flex w-full items-center justify-between gap-5 lg:flex-col lg:items-end">
                          <div className="lg:text-right">
                            <p className="text-xs text-[#849184]">
                              {bn ? "প্রতি কেজির দাম" : "Price per kg"}
                            </p>

                            <p className="mt-1 font-semibold text-[#536356]">
                              ৳{formatMoney(booking.pricePerKg)}
                            </p>
                          </div>

                          <div className="lg:text-right">
                            <p className="text-xs text-[#849184]">
                              {bn ? "মোট মূল্য" : "Total Amount"}
                            </p>

                            <p
                              className={`mt-1 text-2xl font-bold ${
                                booking.status === "cancelled"
                                  ? "text-[#9AA397] line-through"
                                  : "text-[#28543A]"
                              }`}
                            >
                              ৳{formatMoney(booking.totalPrice)}
                            </p>
                          </div>
                        </div>

                        {canPay && (
                          <Link
                            to={`/checkout/${booking._id}`}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#28543A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1D432D]"
                          >
                            <CreditCard size={17} />
                            {paymentStatus === "failed"
                              ? bn
                                ? "আবার পেমেন্ট করুন"
                                : "Retry Payment"
                              : bn
                                ? "এখনই পেমেন্ট করুন"
                                : "Pay Now"}
                            <ArrowRight size={16} />
                          </Link>
                        )}

                        {paymentStatus === "paid" && (
                          <p className="flex items-center gap-2 text-sm font-semibold text-green-700">
                            <CheckCircle2 size={17} />
                            {bn ? "পেমেন্ট সম্পন্ন" : "Payment Completed"}
                          </p>
                        )}

                        {paymentStatus === "refunded" && (
                          <p className="flex items-center gap-2 text-sm font-semibold text-blue-700">
                            <CheckCircle2 size={17} />
                            {bn
                              ? "ডেমো পেমেন্ট ফেরত দেওয়া হয়েছে"
                              : "Demo Payment Refunded"}
                          </p>
                        )}
                      </div>

                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mt-14">
          <div className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-[#EAF0E3] p-7 text-center sm:flex-row sm:text-left sm:p-9">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-white p-3 text-[#47754A]">
                <Sprout size={27} />
              </div>

              <div>
                <h3 className="font-bold text-[#28543A]">
                  {bn ? "আরও তাজা ফসল আবিষ্কার করুন" : "Discover More Fresh Harvests"}
                </h3>

                <p className="mt-1 text-sm text-[#748074]">
                  {bn
                    ? "প্রতিটি বুকিংয়ের মাধ্যমে স্থানীয় কৃষকদের সহায়তা করুন।"
                    : "Support local farmers with every booking."}
                </p>
              </div>
            </div>

            <Link
              to="/crops"
              className="inline-flex items-center gap-2 rounded-full bg-[#28543A] px-6 py-3 font-semibold text-white transition hover:bg-[#1D432D]"
            >
              {bn ? "ফসল দেখুন" : "Browse Crops"}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

      </section>
    </main>
  );
}

export default CustomerDashboard;
