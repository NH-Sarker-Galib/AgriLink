
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Wallet,
  Leaf,
  Loader2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const paymentMethods = [
  {
    id: "bkash_demo",
    name: "bKash",
    description: "Pay using bKash Demo",
    bnDescription: "bKash ডেমোর মাধ্যমে পেমেন্ট করুন",
    color: "border-pink-200 bg-pink-50",
    activeColor: "border-pink-500 bg-pink-50 ring-2 ring-pink-100",
    icon: Smartphone,
    iconColor: "text-pink-600",
  },
  {
    id: "nagad_demo",
    name: "Nagad",
    description: "Pay using Nagad Demo",
    bnDescription: "Nagad ডেমোর মাধ্যমে পেমেন্ট করুন",
    color: "border-orange-200 bg-orange-50",
    activeColor: "border-orange-500 bg-orange-50 ring-2 ring-orange-100",
    icon: Wallet,
    iconColor: "text-orange-600",
  },
  {
    id: "card_demo",
    name: "Card",
    description: "Visa / Mastercard Demo",
    bnDescription: "Visa / Mastercard ডেমো",
    color: "border-blue-200 bg-blue-50",
    activeColor: "border-blue-500 bg-blue-50 ring-2 ring-blue-100",
    icon: CreditCard,
    iconColor: "text-blue-600",
  },
];

export default function Checkout() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const bn = language === "bn";

  const [booking, setBooking] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState("bkash_demo");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const translateMessage = (message) => {
    if (!bn || !message) return message;

    const translations = {
      "Booking not found or you do not have access.":
        "বুকিং পাওয়া যায়নি অথবা আপনার এই বুকিং দেখার অনুমতি নেই।",
      "This booking has already been paid.":
        "এই বুকিংয়ের পেমেন্ট ইতোমধ্যে সম্পন্ন হয়েছে।",
      "Payment is not available for this booking.":
        "এই বুকিংয়ের জন্য পেমেন্ট করা সম্ভব নয়।",
      "Unable to load booking details.":
        "বুকিংয়ের বিস্তারিত তথ্য লোড করা যাচ্ছে না।",
      "Payment processing failed. Please try again.":
        "পেমেন্ট সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
    };

    return translations[message] || message;
  };

  useEffect(() => {
    const fetchBooking = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/bookings/my-bookings");

        const bookings =
          response.data.bookings ||
          response.data ||
          [];

        const currentBooking = bookings.find(
          (item) => item._id === bookingId
        );

        if (!currentBooking) {
          setError(
            translateMessage(
              "Booking not found or you do not have access."
            )
          );
          return;
        }

        setBooking(currentBooking);

        if (currentBooking.paymentStatus === "paid") {
          setResult({
            type: "success",
            message: bn
              ? "এই বুকিংয়ের পেমেন্ট ইতোমধ্যে সম্পন্ন হয়েছে।"
              : "This booking has already been paid.",
            transactionId: currentBooking.transactionId,
          });
        } else if (
          currentBooking.status === "cancelled" ||
          currentBooking.status === "completed"
        ) {
          setError(
            translateMessage(
              "Payment is not available for this booking."
            )
          );
        }
      } catch (err) {
        setError(
          translateMessage(
            err.response?.data?.message ||
              "Unable to load booking details."
          )
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId, bn]);

  const handlePayment = async (simulationResult) => {
    if (!booking || !selectedMethod || processing) return;

    setProcessing(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post("/payments", {
        bookingId: booking._id,
        method: selectedMethod,
        simulationResult,
      });

      const payment = response.data.payment;

      if (simulationResult === "success") {
        setResult({
          type: "success",
          message: response.data.message,
          transactionId: payment?.transactionId,
        });

        setBooking((previous) => ({
          ...previous,
          paymentStatus: "paid",
          paymentMethod: selectedMethod,
          transactionId: payment?.transactionId,
        }));
      } else if (simulationResult === "failed") {
        setResult({
          type: "failed",
          message: response.data.message,
          transactionId: payment?.transactionId,
        });

        setBooking((previous) => ({
          ...previous,
          paymentStatus: "failed",
        }));
      } else {
        setResult({
          type: "cancelled",
          message: response.data.message,
          transactionId: payment?.transactionId,
        });
      }
    } catch (err) {
      setError(
        translateMessage(
          err.response?.data?.message ||
            "Payment processing failed. Please try again."
        )
      );
    } finally {
      setProcessing(false);
    }
  };

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString(bn ? "bn-BD" : "en-BD");

  const translateStatus = (status) => {
    if (!status) return bn ? "উল্লেখ নেই" : "Not specified";
    if (!bn) return status;

    const statuses = {
      pending: "অপেক্ষমাণ",
      confirmed: "নিশ্চিত",
      cancelled: "বাতিল",
      completed: "সম্পন্ন",
      paid: "পরিশোধিত",
      failed: "ব্যর্থ",
    };

    return statuses[status.toLowerCase()] || status;
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F4]">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-[#28543A]"
            size={38}
          />
          <p className="mt-4 font-semibold text-[#536356]">
            {bn ? "চেকআউট লোড হচ্ছে..." : "Loading checkout..."}
          </p>
        </div>
      </main>
    );
  }

  if (error && !booking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F4] px-5">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500" size={42} />

          <h2 className="mt-4 text-xl font-bold text-[#203B2B]">
            {bn ? "চেকআউট খোলা যাচ্ছে না" : "Unable to Open Checkout"}
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#849184]">
            {error}
          </p>

          <Link
            to="/customer-dashboard"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#28543A] px-6 py-3 font-semibold text-white"
          >
            <ArrowLeft size={17} />
            {bn ? "ড্যাশবোর্ডে ফিরে যান" : "Back to Dashboard"}
          </Link>
        </div>
      </main>
    );
  }

  const isPaid = booking?.paymentStatus === "paid";

  const canPay =
    booking &&
    !isPaid &&
    booking.status !== "cancelled" &&
    booking.status !== "completed";

  return (
    <main className="min-h-screen bg-[#FAF9F4]">

      {/* Header */}
      <section className="bg-[#244B35] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/customer-dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            {bn ? "ড্যাশবোর্ডে ফিরে যান" : "Back to Dashboard"}
          </Link>

          <div className="mt-7 flex items-center gap-3">
            <div className="rounded-2xl bg-white/10 p-3">
              <CreditCard size={27} className="text-[#E8D59A]" />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#E8D59A]">
                {bn ? "AGRILINK নিরাপদ চেকআউট" : "AGRILINK SECURE CHECKOUT"}
              </p>

              <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
                {bn ? "পেমেন্ট সম্পন্ন করুন" : "Complete Your Payment"}
              </h1>
            </div>
          </div>

          <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">
            {bn
              ? "আপনার পছন্দের পেমেন্ট পদ্ধতি নির্বাচন করে ডেমো লেনদেন সম্পন্ন করুন।"
              : "Select your preferred payment method and complete your simulated transaction."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">

          {/* Payment Methods */}
          <div className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#78905D]">
                {bn ? "পেমেন্টের বিকল্প" : "Payment Options"}
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#203B2B]">
                {bn ? "পেমেন্ট পদ্ধতি নির্বাচন করুন" : "Choose Payment Method"}
              </h2>

              <p className="mt-2 text-sm text-[#849184]">
                {bn
                  ? "উপলব্ধ ডেমো পেমেন্ট পদ্ধতিগুলোর মধ্যে একটি নির্বাচন করুন।"
                  : "Select one of the available demo payment options."}
              </p>
            </div>

            <div className="mt-7 space-y-4">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const selected = selectedMethod === method.id;

                return (
                  <button
                    key={method.id}
                    type="button"
                    disabled={!canPay || processing}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      selected ? method.activeColor : method.color
                    }`}
                  >
                    <div className="rounded-xl bg-white p-3">
                      <Icon size={25} className={method.iconColor} />
                    </div>

                    <div className="flex-1">
                      <p className="font-bold text-[#203B2B]">
                        {method.name} {bn ? "ডেমো" : "Demo"}
                      </p>

                      <p className="mt-1 text-xs text-[#849184]">
                        {bn ? method.bnDescription : method.description}
                      </p>
                    </div>

                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                        selected
                          ? "border-[#28543A] bg-[#28543A]"
                          : "border-gray-300"
                      }`}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Demo Notice */}
            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-[#E5E8DE] bg-[#F7F8F2] p-4">
              <ShieldCheck
                className="mt-0.5 shrink-0 text-[#47754A]"
                size={21}
              />

              <div>
                <p className="text-sm font-bold text-[#28543A]">
                  {bn ? "ডেমো পেমেন্ট পরিবেশ" : "Demo Payment Environment"}
                </p>

                <p className="mt-1 text-xs leading-6 text-[#849184]">
                  {bn
                    ? "এটি একটি বিশ্ববিদ্যালয় প্রকল্পের সিমুলেশন। এখানে কোনো আসল টাকা লেনদেন হবে না। কখনোই আপনার আসল PIN, OTP অথবা কার্ডের তথ্য দেবেন না।"
                    : "This is a university project simulation. No real money will be transferred. Never enter your real PIN, OTP or card details."}
                </p>
              </div>
            </div>

            {/* Payment Result */}
            {result && (
              <div
                className={`mt-7 rounded-2xl border p-5 ${
                  result.type === "success"
                    ? "border-green-200 bg-green-50"
                    : result.type === "failed"
                      ? "border-red-200 bg-red-50"
                      : "border-amber-200 bg-amber-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  {result.type === "success" ? (
                    <CheckCircle2 className="text-green-600" size={25} />
                  ) : result.type === "failed" ? (
                    <XCircle className="text-red-600" size={25} />
                  ) : (
                    <AlertCircle className="text-amber-600" size={25} />
                  )}

                  <p className="font-bold text-[#203B2B]">
                    {result.type === "success"
                      ? bn ? "পেমেন্ট সফল হয়েছে" : "Payment Successful"
                      : result.type === "failed"
                        ? bn ? "পেমেন্ট ব্যর্থ হয়েছে" : "Payment Failed"
                        : bn ? "পেমেন্ট বাতিল হয়েছে" : "Payment Cancelled"}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-6 text-[#536356]">
                  {result.message}
                </p>

                {result.transactionId && (
                  <p className="mt-3 break-all text-xs font-semibold text-[#536356]">
                    {bn ? "ট্রানজ্যাকশন আইডি:" : "Transaction ID:"}{" "}
                    {result.transactionId}
                  </p>
                )}

                {result.type === "success" && (
                  <Link
                    to="/customer-dashboard"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#28543A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1D432D]"
                  >
                    {bn ? "ড্যাশবোর্ডে ফিরে যান" : "Return to Dashboard"}
                    <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            )}

            {/* Demo Action Buttons */}
            {canPay && (
              <div className="mt-8 space-y-3">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handlePayment("success")}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#28543A] px-6 py-4 font-bold text-white shadow-md transition hover:bg-[#1D432D] disabled:opacity-60"
                >
                  {processing ? (
                    <Loader2 size={19} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={19} />
                  )}

                  {processing
                    ? bn ? "প্রক্রিয়াধীন..." : "Processing..."
                    : bn ? "সফল পেমেন্ট সিমুলেট করুন" : "Simulate Successful Payment"}
                </button>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => handlePayment("failed")}
                    className="flex items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    <XCircle size={17} />
                    {bn ? "ব্যর্থ পেমেন্ট সিমুলেট করুন" : "Simulate Failure"}
                  </button>

                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => handlePayment("cancelled")}
                    className="flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-100 disabled:opacity-60"
                  >
                    {bn ? "ডেমো পেমেন্ট বাতিল করুন" : "Cancel Demo Payment"}
                  </button>
                </div>
              </div>
            )}

            {!canPay && isPaid && (
              <div className="mt-7 rounded-2xl bg-green-50 p-5 text-center">
                <CheckCircle2 className="mx-auto text-green-600" size={32} />

                <p className="mt-3 font-bold text-green-800">
                  {bn
                    ? "এই বুকিংয়ের পেমেন্ট ইতোমধ্যে সম্পন্ন হয়েছে।"
                    : "This booking is already paid."}
                </p>
              </div>
            )}

            {error && (
              <div className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}
          </div>

          {/* Booking Summary */}
          <aside className="h-fit rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#78905D]">
              {bn ? "অর্ডারের সারসংক্ষেপ" : "Order Summary"}
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#203B2B]">
              {bn ? "বুকিংয়ের বিস্তারিত" : "Booking Details"}
            </h2>

            <div className="mt-7 flex items-center gap-4 rounded-2xl bg-[#EEF4E9] p-5">
              <div className="rounded-xl bg-white p-3 text-[#47754A]">
                <Leaf size={27} />
              </div>

              <div>
                <p className="text-xs text-[#849184]">
                  {bn ? "ফসল" : "Crop"}
                </p>

                <p className="mt-1 text-lg font-bold capitalize text-[#28543A]">
                  {booking?.cropName ||
                    booking?.listing?.cropName ||
                    (bn ? "খামারের পণ্য" : "Farm Produce")}
                </p>
              </div>
            </div>

            <div className="mt-7 space-y-5">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#849184]">
                  {bn ? "পরিমাণ" : "Quantity"}
                </span>

                <span className="font-semibold text-[#203B2B]">
                  {formatMoney(booking?.quantity)} kg
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#849184]">
                  {bn ? "প্রতি কেজির দাম" : "Price per kg"}
                </span>

                <span className="font-semibold text-[#203B2B]">
                  ৳{formatMoney(booking?.pricePerKg)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#849184]">
                  {bn ? "বুকিংয়ের অবস্থা" : "Booking Status"}
                </span>

                <span className="font-semibold capitalize text-[#28543A]">
                  {translateStatus(booking?.status)}
                </span>
              </div>

              <div className="border-t border-dashed border-[#DCE5D8] pt-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-bold text-[#203B2B]">
                    {bn ? "সর্বমোট মূল্য" : "Total Amount"}
                  </span>

                  <span className="text-3xl font-extrabold text-[#28543A]">
                    ৳{formatMoney(booking?.totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-7 rounded-2xl bg-[#F7F8F2] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#47754A]">
                <ShieldCheck size={18} />
                {bn
                  ? "সুরক্ষিত ডেমো লেনদেন"
                  : "Protected Demo Transaction"}
              </div>

              <p className="mt-2 text-xs leading-6 text-[#849184]">
                {bn
                  ? "আপনার ডেমো পেমেন্টের তথ্য AgriLink ডেটাবেজে সংরক্ষিত হবে।"
                  : "Your simulated payment record will be saved in the AgriLink database."}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
