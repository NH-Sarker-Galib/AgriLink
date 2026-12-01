
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  BrainCircuit,
  MapPin,
  Wallet,
  ShoppingBasket,
  Leaf,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  Bot,
  Stars,
  TrendingUp
} from "lucide-react";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

function SmartRecommendations() {
  const { language } = useLanguage();
  const tr = (en, bn) => (language === "bn" ? bn : en);
  const [form, setForm] = useState({
    budget: "",
    location: "",
    quantity: "1",
    preferredCrop: ""
  });

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [failedImages, setFailedImages] = useState([]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);
    setSearched(true);
    setRecommendations([]);
    setFailedImages([]);

    try {
      const payload = {
        quantity: Number(form.quantity),
        location: form.location.trim(),
        preferredCrop: form.preferredCrop.trim()
      };

      if (form.budget.trim()) {
        payload.budget = Number(form.budget);
      }

      const response = await api.post(
        "/listings/recommendations",
        payload
      );

      setRecommendations(
        response.data.recommendations || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          tr("Unable to generate recommendations. Please try again.", "সুপারিশ তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।")
      );
    } finally {
      setLoading(false);
    }
  };

  const resetSearch = () => {
    setForm({
      budget: "",
      location: "",
      quantity: "1",
      preferredCrop: ""
    });

    setRecommendations([]);
    setError("");
    setSearched(false);
    setFailedImages([]);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#FAF9F4]">
      {/* AI Hero Section */}
      <section className="relative overflow-hidden bg-[#173D2A] px-5 pb-20 pt-16 text-white sm:px-8 lg:px-16">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#79B65B]/20 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-[#D8B76B]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col items-center text-center">
            {/* AI Branding */}
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#A8D49A]/30 bg-white/10 px-5 py-2.5 shadow-lg shadow-black/10 backdrop-blur-md">
              <Sparkles size={17} className="text-[#D6E99C]" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E1EFCB]">
                {tr("AgriLink Intelligence", "AgriLink ইন্টেলিজেন্স")}
              </span>

              <span className="ml-1 h-2 w-2 animate-pulse rounded-full bg-[#A9D96E]" />
            </div>

            {/* AI Icon */}
            <div className="relative mb-7 flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/20 bg-gradient-to-br from-[#82B96B] to-[#376B45] shadow-2xl shadow-black/20">
              <div className="absolute inset-1 rounded-[1.7rem] border border-white/20" />

              <BrainCircuit
                size={48}
                strokeWidth={1.5}
                className="relative text-white"
              />

              <Sparkles
                size={20}
                className="absolute -right-2 -top-2 text-[#F3D98B]"
              />

              <Stars
                size={17}
                className="absolute -bottom-1 -left-2 text-[#D6E99C]"
              />
            </div>

            <p className="text-sm font-semibold text-[#B9D8A8]">
              {tr("YOUR PERSONAL HARVEST ASSISTANT", "আপনার ব্যক্তিগত ফসল সহকারী")}
            </p>

            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              {tr("Smarter Choices.", "আরও বুদ্ধিমান সিদ্ধান্ত।")}
              <span className="block bg-gradient-to-r from-[#D8EAA9] to-[#A5D28B] bg-clip-text text-transparent">
                {tr("Fresher Harvests.", "আরও সতেজ ফসল।")}
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              {tr("Tell us what you need. Our intelligent recommendation system will analyze available crops, compare prices and find the best matches for you.", "আপনার কী প্রয়োজন তা জানান। আমাদের স্মার্ট সুপারিশ ব্যবস্থা উপলব্ধ ফসল বিশ্লেষণ করবে, দাম তুলনা করবে এবং আপনার জন্য সবচেয়ে উপযুক্ত ফসল খুঁজে দেবে।")}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs text-white/80">
                <CheckCircle2 size={15} className="text-[#B6D990]" />
                {tr("Budget Smart", "বাজেট অনুযায়ী")}
              </span>

              <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs text-white/80">
                <CheckCircle2 size={15} className="text-[#B6D990]" />
                {tr("Stock Aware", "মজুত বিবেচনায়")}
              </span>

              <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs text-white/80">
                <CheckCircle2 size={15} className="text-[#B6D990]" />
                {tr("Location Based", "অবস্থান অনুযায়ী")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="relative z-10 px-5 pb-20 sm:px-8 lg:px-16">
        <div className="mx-auto -mt-8 grid max-w-7xl items-start gap-8 lg:grid-cols-5">
          {/* Preference Form */}
          <div className="lg:col-span-2">
            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-xl shadow-[#314D35]/10 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2E3] text-[#47754A]">
                  <Bot size={25} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#203B2B]">
                    {tr("Tell AI Your Needs", "AI-কে আপনার প্রয়োজন জানান")}
                  </h2>

                  <p className="text-xs text-[#849184]">
                    {tr("Personalize your recommendations", "আপনার পছন্দ অনুযায়ী সুপারিশ নিন")}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                {/* Budget */}
                <div>
                  <label
                    htmlFor="budget"
                    className="mb-2 flex items-center gap-2 text-sm font-bold text-[#334B38]"
                  >
                    <Wallet size={17} className="text-[#78905D]" />
                    {tr("Your Budget (BDT)", "আপনার বাজেট (টাকা)")}
                  </label>

                  <input
                    id="budget"
                    name="budget"
                    type="number"
                    min="1"
                    step="any"
                    value={form.budget}
                    onChange={handleChange}
                    placeholder={tr("Example: 500", "উদাহরণ: ৫০০")}
                    className="w-full rounded-xl border border-[#E1E8DC] bg-[#FAFBF8] px-4 py-3.5 text-sm outline-none transition focus:border-[#71965F] focus:ring-4 focus:ring-[#71965F]/10"
                  />

                  <p className="mt-2 text-xs text-[#9AA497]">
                    {tr("Leave empty if you have no fixed budget.", "নির্দিষ্ট বাজেট না থাকলে ঘরটি খালি রাখুন।")}
                  </p>
                </div>

                {/* Location */}
                <div>
                  <label
                    htmlFor="location"
                    className="mb-2 flex items-center gap-2 text-sm font-bold text-[#334B38]"
                  >
                    <MapPin size={17} className="text-[#78905D]" />
                    {tr("Preferred Location", "পছন্দের অবস্থান")}
                  </label>

                  <input
                    id="location"
                    name="location"
                    type="text"
                    value={form.location}
                    onChange={handleChange}
                    placeholder={tr("Example: Dhaka", "উদাহরণ: ঢাকা")}
                    className="w-full rounded-xl border border-[#E1E8DC] bg-[#FAFBF8] px-4 py-3.5 text-sm outline-none transition focus:border-[#71965F] focus:ring-4 focus:ring-[#71965F]/10"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label
                    htmlFor="quantity"
                    className="mb-2 flex items-center gap-2 text-sm font-bold text-[#334B38]"
                  >
                    <ShoppingBasket
                      size={17}
                      className="text-[#78905D]"
                    />
                    {tr("Required Quantity (kg)", "প্রয়োজনীয় পরিমাণ (কেজি)")}
                  </label>

                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.quantity}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[#E1E8DC] bg-[#FAFBF8] px-4 py-3.5 text-sm outline-none transition focus:border-[#71965F] focus:ring-4 focus:ring-[#71965F]/10"
                  />
                </div>

                {/* Crop Preference */}
                <div>
                  <label
                    htmlFor="preferredCrop"
                    className="mb-2 flex items-center gap-2 text-sm font-bold text-[#334B38]"
                  >
                    <Leaf size={17} className="text-[#78905D]" />
                    {tr("Preferred Crop", "পছন্দের ফসল")}
                  </label>

                  <input
                    id="preferredCrop"
                    name="preferredCrop"
                    type="text"
                    value={form.preferredCrop}
                    onChange={handleChange}
                    placeholder={tr("Example: Potato, Tomato or Any", "উদাহরণ: আলু, টমেটো অথবা যেকোনো ফসল")}
                    className="w-full rounded-xl border border-[#E1E8DC] bg-[#FAFBF8] px-4 py-3.5 text-sm outline-none transition focus:border-[#71965F] focus:ring-4 focus:ring-[#71965F]/10"
                  />

                  <p className="mt-2 text-xs text-[#9AA497]">
                    {tr("Leave empty to explore all available crops.", "সব উপলব্ধ ফসল দেখতে ঘরটি খালি রাখুন।")}
                  </p>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#28543A] to-[#477B4B] px-6 py-4 font-bold text-white shadow-lg shadow-[#28543A]/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={20}
                        className="animate-spin"
                      />
                      {tr("Analyzing Your Needs...", "আপনার প্রয়োজন বিশ্লেষণ করা হচ্ছে...")}
                    </>
                  ) : (
                    <>
                      <Sparkles
                        size={19}
                        className="transition group-hover:rotate-12"
                      />
                      {tr("Generate Smart Recommendations", "স্মার্ট সুপারিশ তৈরি করুন")}
                      <ArrowRight
                        size={18}
                        className="transition group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#F3F6EF] p-4">
                <Lightbulb
                  size={19}
                  className="mt-0.5 shrink-0 text-[#78905D]"
                />

                <p className="text-xs leading-6 text-[#73816F]">
                  <strong className="text-[#405B3E]">
                    {tr("Smart Tip:", "স্মার্ট পরামর্শ:")}
                  </strong>{" "}
                  {tr("Enter your budget and location to get more relevant crop suggestions.", "আরও প্রাসঙ্গিক ফসলের সুপারিশ পেতে আপনার বাজেট ও অবস্থান লিখুন।")}
                </p>
              </div>
            </div>
          </div>

          {/* Recommendation Results */}
          <div className="lg:col-span-3">
            <div className="rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles
                      size={19}
                      className="text-[#78905D]"
                    />

                    <h2 className="text-xl font-bold text-[#203B2B]">
                      {tr("Smart Recommendations", "স্মার্ট সুপারিশ")}
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-[#849184]">
                    {tr("Your personalized crop suggestions", "আপনার পছন্দ অনুযায়ী ফসলের সুপারিশ")}
                  </p>
                </div>

                {recommendations.length > 0 && (
                  <button
                    type="button"
                    onClick={resetSearch}
                    className="flex items-center gap-2 rounded-full border border-[#E1E8DC] px-4 py-2 text-xs font-semibold text-[#47754A] transition hover:bg-[#F3F6EF]"
                  >
                    <RefreshCw size={14} />
                    {tr("Reset", "রিসেট")}
                  </button>
                )}
              </div>

              {/* Initial State */}
              {!searched && !loading && (
                <div className="flex min-h-[390px] flex-col items-center justify-center px-4 py-12 text-center">
                  <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#E9F2E1] to-[#D5E7C8]">
                    <BrainCircuit
                      size={48}
                      className="text-[#47754A]"
                      strokeWidth={1.4}
                    />

                    <Sparkles
                      size={22}
                      className="absolute right-1 top-1 text-[#B58B38]"
                    />
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-[#284431]">
                    {tr("Ready to Find Your Best Crops?", "আপনার জন্য সেরা ফসল খুঁজতে প্রস্তুত?")}
                  </h3>

                  <p className="mt-3 max-w-sm text-sm leading-7 text-[#879284]">
                    {tr("Share your preferences and let AgriLink Intelligence discover suitable harvests from local farmers.", "আপনার পছন্দ জানান, AgriLink ইন্টেলিজেন্স স্থানীয় কৃষকদের উপযুক্ত ফসল খুঁজে দেবে।")}
                  </p>

                  <div className="mt-7 flex items-center gap-2 rounded-full bg-[#F0F5EB] px-5 py-2.5 text-xs font-semibold text-[#668252]">
                    <Stars size={15} />
                    {tr("Your Smart Shopping Starts Here", "আপনার স্মার্ট কেনাকাটা শুরু হোক এখান থেকে")}
                  </div>
                </div>
              )}

              {/* Loading State */}
              {loading && (
                <div className="flex min-h-[390px] flex-col items-center justify-center py-12 text-center">
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#EDF4E7]">
                    <BrainCircuit
                      size={43}
                      className="text-[#47754A]"
                    />

                    <div className="absolute inset-0 animate-ping rounded-full border border-[#8FB77D]/40" />
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-[#284431]">
                    {tr("Analyzing Your Preferences", "আপনার পছন্দ বিশ্লেষণ করা হচ্ছে")}
                  </h3>

                  <p className="mt-3 max-w-sm text-sm leading-7 text-[#879284]">
                    {tr("Comparing available stock, prices and location to find suitable crops...", "উপযুক্ত ফসল খুঁজতে উপলব্ধ মজুত, দাম ও অবস্থান তুলনা করা হচ্ছে...")}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#78905D]">
                    <Loader2 size={15} className="animate-spin" />
                    {tr("Smart analysis in progress", "স্মার্ট বিশ্লেষণ চলছে")}
                  </div>
                </div>
              )}

              {/* Error State */}
              {!loading && error && (
                <div className="my-8 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
                  <p className="font-semibold text-red-700">
                    {tr("Recommendation Error", "সুপারিশ তৈরিতে সমস্যা")}
                  </p>

                  <p className="mt-2 text-sm text-red-600">
                    {error}
                  </p>
                </div>
              )}

              {/* Empty Results */}
              {!loading &&
                searched &&
                !error &&
                recommendations.length === 0 && (
                  <div className="flex min-h-[350px] flex-col items-center justify-center py-12 text-center">
                    <ShoppingBasket
                      size={48}
                      className="text-[#A0AD97]"
                    />

                    <h3 className="mt-5 text-lg font-bold text-[#284431]">
                      {tr("No Matching Crops Found", "মিল থাকা কোনো ফসল পাওয়া যায়নি")}
                    </h3>

                    <p className="mt-3 max-w-sm text-sm leading-7 text-[#879284]">
                      {tr("Try increasing your budget, reducing the required quantity or changing your crop preference.", "আপনার বাজেট বাড়িয়ে, প্রয়োজনীয় পরিমাণ কমিয়ে অথবা পছন্দের ফসল পরিবর্তন করে আবার চেষ্টা করুন।")}
                    </p>

                    <button
                      type="button"
                      onClick={resetSearch}
                      className="mt-6 rounded-full bg-[#28543A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1D432D]"
                    >
                      {tr("Try Again", "আবার চেষ্টা করুন")}
                    </button>
                  </div>
                )}

              {/* Results */}
              {!loading && recommendations.length > 0 && (
                <div className="mt-8">
                  <div className="mb-6 flex items-center justify-between rounded-2xl bg-[#F0F5EB] p-4">
                    <div>
                      <p className="text-sm font-bold text-[#36573B]">
                        {tr("Analysis Complete", "বিশ্লেষণ সম্পন্ন")}
                      </p>

                      <p className="mt-1 text-xs text-[#82907C]">
                        {recommendations.length} {tr("matching crop(s) found", "টি মিল থাকা ফসল পাওয়া গেছে")}
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#58834C]">
                      <TrendingUp size={22} />
                    </div>
                  </div>

                  <div className="space-y-5">
                    {recommendations.map((crop, index) => (
                      <article
                        key={crop._id}
                        className="group overflow-hidden rounded-2xl border border-[#E7EBE2] bg-white transition hover:border-[#AFC8A3] hover:shadow-lg hover:shadow-[#314D35]/5"
                      >
                        <div className="flex flex-col sm:flex-row">
                          {/* Crop Image */}
                          <div className="relative h-48 shrink-0 overflow-hidden bg-[#E8EDE3] sm:h-auto sm:w-44">
                            {crop.image &&
                            !failedImages.includes(crop._id) ? (
                              <img
                                src={crop.image}
                                alt={crop.cropName}
                                onError={() =>
                                  setFailedImages((previous) => [
                                    ...previous,
                                    crop._id
                                  ])
                                }
                                className="h-full min-h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full min-h-44 items-center justify-center text-[#78905D]">
                                <SproutFallback />
                              </div>
                            )}

                            {index === 0 && (
                              <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[#28543A] px-3 py-1.5 text-[10px] font-bold text-white shadow">
                                <Sparkles size={12} />
                                {tr("TOP MATCH", "সেরা মিল")}
                              </div>
                            )}
                          </div>

                          {/* Crop Details */}
                          <div className="flex min-w-0 flex-1 flex-col p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="text-lg font-bold capitalize text-[#24452F]">
                                  {crop.cropName}
                                </h3>

                                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#8B9786]">
                                  <MapPin size={13} />
                                  {crop.location}
                                </p>
                              </div>

                              <div className="shrink-0 rounded-xl bg-[#EFF5E9] px-3 py-2 text-center">
                                <p className="text-[10px] font-semibold uppercase text-[#809375]">
                                  {tr("Match", "মিল")}
                                </p>

                                <p className="text-lg font-bold text-[#47754A]">
                                  {crop.recommendationScore}
                                </p>
                              </div>
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-3">
                              <div className="rounded-xl bg-[#F7F8F4] p-3">
                                <p className="text-[10px] text-[#899587]">
                                  {tr("Price / kg", "প্রতি কেজির দাম")}
                                </p>

                                <p className="mt-1 font-bold text-[#28543A]">
                                  ৳{crop.pricePerKg}
                                </p>
                              </div>

                              <div className="rounded-xl bg-[#F7F8F4] p-3">
                                <p className="text-[10px] text-[#899587]">
                                  {tr("Total Price", "মোট দাম")}
                                </p>

                                <p className="mt-1 font-bold text-[#28543A]">
                                  ৳{Number(
                                    crop.totalPrice
                                  ).toLocaleString("en-BD")}
                                </p>
                              </div>
                            </div>

                            {/* Recommendation Reasons */}
                            <div className="mt-4">
                              <p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#536B4C]">
                                <Lightbulb
                                  size={14}
                                  className="text-[#B28A3B]"
                                />
                                {tr("Why this crop?", "কেন এই ফসলটি?")}
                              </p>

                              <div className="flex flex-wrap gap-2">
                                {(
                                  crop.recommendationReasons || []
                                ).map((reason, reasonIndex) => (
                                  <span
                                    key={reasonIndex}
                                    className="flex items-center gap-1 rounded-full bg-[#F0F5EB] px-2.5 py-1.5 text-[10px] font-medium text-[#68815C]"
                                  >
                                    <CheckCircle2 size={11} />
                                    {reason}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Farmer & Button */}
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF0E8] pt-4">
                              <p className="text-xs text-[#899587]">
                                {tr("Farmer:", "কৃষক:")}{" "}
                                <span className="font-semibold text-[#536B4C]">
                                  {crop.farmer?.name ||
                                    tr("Local Farmer", "স্থানীয় কৃষক")}
                                </span>
                              </p>

                              <Link
                                to={`/crops/${crop._id}`}
                                className="inline-flex items-center gap-2 rounded-full bg-[#28543A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1D432D]"
                              >
                                {tr("View Crop", "ফসল দেখুন")}
                                <ArrowRight size={14} />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-col items-center gap-3 rounded-2xl border border-[#E5EBDD] bg-[#F6F8F2] p-5 text-center">
                    <Sparkles
                      size={21}
                      className="text-[#78905D]"
                    />

                    <p className="text-sm font-semibold text-[#36573B]">
                      {tr("Smart Suggestions, Better Shopping", "স্মার্ট সুপারিশ, আরও ভালো কেনাকাটা")}
                    </p>

                    <p className="text-xs leading-6 text-[#849184]">
                      {tr("Recommendations are based on your preferences and currently available farmer listings.", "সুপারিশগুলো আপনার পছন্দ এবং বর্তমানে কৃষকদের উপলব্ধ ফসলের তালিকার ওপর ভিত্তি করে তৈরি।")}
                    </p>

                    <button
                      type="button"
                      onClick={resetSearch}
                      className="mt-1 flex items-center gap-2 text-xs font-bold text-[#47754A] hover:underline"
                    >
                      <RefreshCw size={13} />
                      {tr("Start a New Search", "নতুন করে খুঁজুন")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

// Simple crop image fallback
function SproutFallback() {
  const { language } = useLanguage();
  const tr = (en, bn) => (language === "bn" ? bn : en);

  return (
    <div className="flex flex-col items-center gap-2">
      <Leaf size={45} strokeWidth={1.3} />
      <span className="text-xs font-medium">
        {tr("Fresh Produce", "টাটকা ফসল")}
      </span>
    </div>
  );
}

export default SmartRecommendations;
