
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Leaf,
  User,
  Mail,
  Lock,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  Sprout,
  ShoppingBasket,
  AlertCircle,
  CheckCircle2,
  Camera,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import CountryPhoneField from "../components/CountryPhoneField";

function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, loading } = useAuth();
  const { language } = useLanguage();

  const bn = language === "bn";

  const requestedRole = searchParams.get("role");

  const initialRole =
    requestedRole === "farmer" || requestedRole === "customer"
      ? requestedRole
      : "customer";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: initialRole,
    address: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePreview, setProfilePreview] = useState("");
  const [countryCode, setCountryCode] = useState("+880");

  useEffect(() => {
    return () => {
      if (profilePreview) {
        URL.revokeObjectURL(profilePreview);
      }
    };
  }, [profilePreview]);

  const handleProfilePictureChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        bn
          ? "শুধু JPG, PNG অথবা WEBP ছবি ব্যবহার করুন।"
          : "Please select a JPG, PNG, or WEBP image."
      );

      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError(
        bn
          ? "ছবির সাইজ সর্বোচ্চ ২ MB হতে পারবে।"
          : "Profile picture must be 2 MB or smaller."
      );

      event.target.value = "";
      return;
    }

    setError("");
    setProfilePicture(file);
    setProfilePreview(URL.createObjectURL(file));
  };

  const removeProfilePicture = () => {
    setProfilePicture(null);
    setProfilePreview("");
  };

  const translateError = (message) => {
    if (!bn) return message;

    const messages = {
      "Please complete all required fields.":
        "অনুগ্রহ করে প্রয়োজনীয় সব তথ্য পূরণ করুন।",

      "Password must contain at least 6 characters.":
        "পাসওয়ার্ডে কমপক্ষে ৬টি অক্ষর থাকতে হবে।",

      "Registration failed. Please try again.":
        "রেজিস্ট্রেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।",

      "Email already exists.":
        "এই ইমেইল দিয়ে ইতোমধ্যে অ্যাকাউন্ট তৈরি করা হয়েছে।",

      "User already exists.":
        "এই ব্যবহারকারীর অ্যাকাউন্ট ইতোমধ্যে রয়েছে।",
    };

    return messages[message] || message;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.phone.trim() ||
      !form.address.trim()
    ) {
      setError(
        bn
          ? "অনুগ্রহ করে প্রয়োজনীয় সব তথ্য পূরণ করুন।"
          : "Please complete all required fields."
      );
      return;
    }

    if (form.password.length < 6) {
      setError(
        bn
          ? "পাসওয়ার্ডে কমপক্ষে ৬টি অক্ষর থাকতে হবে।"
          : "Password must contain at least 6 characters."
      );
      return;
    }

    const localPhone = form.phone.replace(/\D/g, "");

    if (localPhone.length < 6 || localPhone.length > 15) {
      setError(
        bn
          ? "সঠিক ফোন নম্বর লিখুন।"
          : "Please enter a valid phone number."
      );
      return;
    }

    const normalizedPhone =
      `${countryCode}${localPhone.replace(/^0+/, "")}`;

    try {
      await register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: normalizedPhone,
        address: form.address.trim(),
        profile_picture: profilePicture,
      });

      setSuccess(
        bn
          ? "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে! লগইন পেজে নিয়ে যাওয়া হচ্ছে..."
          : "Account created successfully! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Registration failed. Please try again.";

      setError(translateError(message));
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF9F4] px-5 py-12 sm:px-8 lg:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] border border-[#E5E8DE] bg-white shadow-xl shadow-[#314D35]/10 lg:grid-cols-[0.85fr_1.15fr]">

        {/* Left Side */}
        <div className="relative hidden overflow-hidden bg-[#244B35] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#78905D]/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#D5C38A]/10 blur-3xl" />

          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-2">
              <Leaf size={30} />
              <span className="text-2xl font-extrabold">
                AgriLink
              </span>
            </Link>

            <div className="mt-24">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-[#E8D59A]">
                <Sprout size={17} />
                {bn
                  ? "আমাদের কমিউনিটিতে যোগ দিন"
                  : "Join Our Community"}
              </div>

              <h1 className="mt-7 text-5xl font-bold leading-tight">
                {bn ? "একসাথে" : "Grow"}
                <br />
                {bn ? "বড় হই।" : "Together."}
                <br />
                <span className="text-[#E8D59A]">
                  {bn
                    ? "একসাথে এগিয়ে যাই।"
                    : "Thrive Together."}
                </span>
              </h1>

              <p className="mt-6 max-w-sm leading-8 text-white/75">
                {bn
                  ? "বাংলাদেশের কৃষক ও পরিবারের মধ্যে আরও ভালো সম্পর্ক গড়ে তুলতে আমাদের সাথে যুক্ত হোন। প্রতিটি সংযোগই গুরুত্বপূর্ণ।"
                  : "Be part of a better connection between Bangladesh's farmers and families. Every connection makes a difference."}
              </p>
            </div>
          </div>

          <div className="relative space-y-3 text-sm text-white/75">
            <p className="flex items-center gap-2">
              <CheckCircle2
                size={17}
                className="text-[#E8D59A]"
              />
              {bn
                ? "কৃষকদের জন্য ন্যায্য সুযোগ"
                : "Fair opportunities for farmers"}
            </p>

            <p className="flex items-center gap-2">
              <CheckCircle2
                size={17}
                className="text-[#E8D59A]"
              />
              {bn
                ? "ক্রেতাদের জন্য তাজা ফসল"
                : "Fresh harvests for customers"}
            </p>
          </div>
        </div>

        {/* Registration Form */}
        <div className="p-7 sm:p-12 lg:p-14">
          <div className="mb-8 lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[#176638]"
            >
              <Leaf size={29} />
              <span className="text-2xl font-extrabold">
                AgriLink
              </span>
            </Link>
          </div>

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
            {bn
              ? "আপনার অ্যাকাউন্ট তৈরি করুন"
              : "Create Your Account"}
          </p>

          <h2 className="mt-3 text-3xl font-bold text-[#203B2B] sm:text-4xl">
            {bn ? "AgriLink-এ যোগ দিন" : "Join AgriLink"}
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#849184]">
            {bn
              ? "কৃষক অথবা ক্রেতা হিসেবে নিবন্ধন করুন এবং আমাদের কমিউনিটির অংশ হোন।"
              : "Register as a farmer or customer and become part of our community."}
          </p>

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
              />
              {error}
            </div>
          )}

          {success && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0"
              />
              {success}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >
            {/* Role Selection */}
            <div>
              <label className="mb-3 block text-sm font-semibold text-[#405343]">
                {bn
                  ? "আমি যোগ দিতে চাই"
                  : "I want to join as"}
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      role: "customer",
                    }))
                  }
                  aria-pressed={form.role === "customer"}
                  className={`flex items-center justify-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition ${
                    form.role === "customer"
                      ? "border-[#47754A] bg-[#EEF4E9] text-[#28543A] ring-2 ring-[#78905D]/15"
                      : "border-[#DCE5D8] bg-white text-[#849184] hover:bg-[#F5F7F1]"
                  }`}
                >
                  <ShoppingBasket size={20} />
                  {bn ? "ক্রেতা" : "Customer"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      role: "farmer",
                    }))
                  }
                  aria-pressed={form.role === "farmer"}
                  className={`flex items-center justify-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition ${
                    form.role === "farmer"
                      ? "border-[#47754A] bg-[#EEF4E9] text-[#28543A] ring-2 ring-[#78905D]/15"
                      : "border-[#DCE5D8] bg-white text-[#849184] hover:bg-[#F5F7F1]"
                  }`}
                >
                  <Sprout size={20} />
                  {bn ? "কৃষক" : "Farmer"}
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#405343]">
                {bn ? "সম্পূর্ণ নাম *" : "Full Name *"}
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-4 focus-within:border-[#78905D] focus-within:ring-2 focus-within:ring-[#78905D]/15">
                <User
                  size={18}
                  className="shrink-0 text-[#78905D]"
                />

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder={
                    bn
                      ? "আপনার সম্পূর্ণ নাম লিখুন"
                      : "Enter your full name"
                  }
                  autoComplete="name"
                  required
                  className="w-full bg-transparent py-3.5 text-sm text-[#203B2B] outline-none placeholder:text-[#A1AAA0]"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#405343]">
                {bn ? "ইমেইল ঠিকানা *" : "Email Address *"}
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-4 focus-within:border-[#78905D] focus-within:ring-2 focus-within:ring-[#78905D]/15">
                <Mail
                  size={18}
                  className="shrink-0 text-[#78905D]"
                />

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full bg-transparent py-3.5 text-sm text-[#203B2B] outline-none placeholder:text-[#A1AAA0]"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#405343]">
                {bn ? "পাসওয়ার্ড *" : "Password *"}
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-4 focus-within:border-[#78905D] focus-within:ring-2 focus-within:ring-[#78905D]/15">
                <Lock
                  size={18}
                  className="shrink-0 text-[#78905D]"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={
                    bn
                      ? "কমপক্ষে ৬টি অক্ষর"
                      : "Minimum 6 characters"
                  }
                  autoComplete="new-password"
                  minLength={6}
                  required
                  className="w-full bg-transparent py-3.5 text-sm text-[#203B2B] outline-none placeholder:text-[#A1AAA0]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="shrink-0 text-[#849184] hover:text-[#28543A]"
                  aria-label={
                    showPassword
                      ? bn
                        ? "পাসওয়ার্ড লুকান"
                        : "Hide password"
                      : bn
                        ? "পাসওয়ার্ড দেখান"
                        : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Phone - CountryPhoneField Integration */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#405343]">
                {bn ? "ফোন নম্বর *" : "Phone Number *"}
              </label>

              <CountryPhoneField
                value={form.phone}
                onChange={(phone) => {
                  setForm((previous) => ({
                    ...previous,
                    phone,
                  }));
                }}
                countryCode={countryCode}
                onCountryCodeChange={setCountryCode}
                language={language}
              />
            </div>

            {/* Address */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#405343]">
                {bn
                  ? "ঠিকানা / অবস্থান *"
                  : "Address / Location *"}
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-4 focus-within:border-[#78905D] focus-within:ring-2 focus-within:ring-[#78905D]/15">
                <MapPin
                  size={18}
                  className="shrink-0 text-[#78905D]"
                />

                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder={
                    bn
                      ? "যেমন: রংপুর, বাংলাদেশ"
                      : "e.g. Rangpur, Bangladesh"
                  }
                  autoComplete="street-address"
                  required
                  className="w-full bg-transparent py-3.5 text-sm text-[#203B2B] outline-none placeholder:text-[#A1AAA0]"
                />
              </div>
            </div>

            {/* Optional Profile Picture */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#405343]">
                {bn
                  ? "প্রোফাইল ছবি (ঐচ্ছিক)"
                  : "Profile Picture (Optional)"}
              </label>

              <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-[#C9D8C5] bg-[#FAFBF8] p-4 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DCE5D8] bg-[#EEF4E9]">
                  {profilePreview ? (
                    <img
                      src={profilePreview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User
                      size={34}
                      className="text-[#78905D]"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#28543A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D432D]">
                    <Camera size={17} />

                    {profilePreview
                      ? bn
                        ? "ছবি পরিবর্তন করুন"
                        : "Change Photo"
                      : bn
                        ? "ছবি নির্বাচন করুন"
                        : "Choose Photo"}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProfilePictureChange}
                      className="hidden"
                    />
                  </label>

                  {profilePreview && (
                    <button
                      type="button"
                      onClick={removeProfilePicture}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <X size={16} />
                      {bn ? "সরান" : "Remove"}
                    </button>
                  )}

                  <p className="w-full text-xs text-[#849184]">
                    {bn
                      ? "JPG, PNG বা WEBP • সর্বোচ্চ ২ MB"
                      : "JPG, PNG or WEBP • Maximum 2 MB"}
                  </p>
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !!success}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#28543A] px-6 py-4 font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-[#1D432D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? bn
                  ? "অ্যাকাউন্ট তৈরি হচ্ছে..."
                  : "Creating Account..."
                : bn
                  ? "আমার অ্যাকাউন্ট তৈরি করুন"
                  : "Create My Account"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="my-7 border-t border-[#EDF0E8]" />

          <p className="text-center text-sm text-[#748074]">
            {bn
              ? "ইতোমধ্যে অ্যাকাউন্ট আছে?"
              : "Already have an account?"}{" "}

            <Link
              to="/login"
              className="font-bold text-[#47754A] hover:text-[#28543A]"
            >
              {bn ? "লগইন করুন" : "Sign In"}
            </Link>
          </p>

          <Link
            to="/"
            className="mt-5 block text-center text-sm font-medium text-[#849184] transition hover:text-[#28543A]"
          >
            {bn
              ? "← হোম পেজে ফিরে যান"
              : "← Back to Home"}
          </Link>
        </div>
      </div>
    </main>
  );
}

export default Register;
