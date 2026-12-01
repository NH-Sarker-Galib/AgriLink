
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sprout,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const { language } = useLanguage();

  const bn = language === "bn";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const translateError = (message) => {
    if (!bn) return message;

    const errorTranslations = {
      "Please enter your email and password.":
        "আপনার ইমেইল ও পাসওয়ার্ড লিখুন।",
      "Unable to identify your account. Please try again.":
        "আপনার অ্যাকাউন্ট শনাক্ত করা যায়নি। আবার চেষ্টা করুন।",
      "Invalid account role.": "অ্যাকাউন্টের ধরন সঠিক নয়।",
      "Login failed. Please check your credentials.":
        "লগইন ব্যর্থ হয়েছে। আপনার তথ্য যাচাই করে আবার চেষ্টা করুন।",
      "Invalid email or password.":
        "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।",
      "User not found.": "ব্যবহারকারীকে খুঁজে পাওয়া যায়নি।",
      "Incorrect password.": "পাসওয়ার্ড সঠিক নয়।",
    };

    return errorTranslations[message] || message;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError(
        bn
          ? "আপনার ইমেইল ও পাসওয়ার্ড লিখুন।"
          : "Please enter your email and password."
      );
      return;
    }

    try {
      const response = await login(normalizedEmail, password);
      const loggedInUser = response.user;

      if (!loggedInUser || !loggedInUser.role) {
        setError(
          bn
            ? "আপনার অ্যাকাউন্ট শনাক্ত করা যায়নি। আবার চেষ্টা করুন।"
            : "Unable to identify your account. Please try again."
        );
        return;
      }

      if (loggedInUser.role === "farmer") {
        navigate("/farmer-dashboard", { replace: true });
      } else if (loggedInUser.role === "customer") {
        navigate("/customer-dashboard", { replace: true });
      } else {
        setError(
          bn ? "অ্যাকাউন্টের ধরন সঠিক নয়।" : "Invalid account role."
        );
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please check your credentials.";

      setError(translateError(message));
    }
  };

  return (
    <main className="flex min-h-[85vh] items-center justify-center bg-[#FAF9F4] px-5 py-14 sm:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#E5E8DE] bg-white shadow-xl shadow-[#314D35]/10 lg:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden overflow-hidden bg-[#244B35] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#78905D]/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#D5C38A]/10 blur-3xl" />

          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-2">
              <Leaf size={30} />
              <span className="text-2xl font-extrabold">AgriLink</span>
            </Link>

            <div className="mt-24">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-[#E8D59A]">
                <Sprout size={17} />
                {bn ? "একসাথে এগিয়ে চলি" : "Growing Together"}
              </div>

              <h1 className="mt-7 text-5xl font-bold leading-tight">
                {bn ? "আবারও" : "Welcome"}
                <br />
                {bn ? "স্বাগতম" : "Back to"}
                <br />
                <span className="text-[#E8D59A]">AgriLink.</span>
              </h1>

              <p className="mt-6 max-w-sm leading-8 text-white/75">
                {bn
                  ? "স্থানীয় কৃষকদের সাথে যুক্ত হন, তাজা ফসল খুঁজুন এবং আপনার প্রতিটি খাদ্য কেনাকাটাকে আরও অর্থবহ করে তুলুন।"
                  : "Connect with local farmers, discover fresh harvests, and make every food purchase more meaningful."}
              </p>
            </div>
          </div>

          <p className="relative text-sm text-white/55">
            {bn
              ? "খামার থেকে ঘরে – ন্যায্য দাম, তাজা ফসল।"
              : "From Farm to Home – Fair Prices, Fresh Harvests."}
          </p>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">
          <div className="w-full max-w-md">
            <div className="mb-9 lg:hidden">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-[#176638]"
              >
                <Leaf size={29} />
                <span className="text-2xl font-extrabold">AgriLink</span>
              </Link>
            </div>

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
              {bn ? "আবারও স্বাগতম" : "Welcome Back"}
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#203B2B] sm:text-4xl">
              {bn ? "লগইন করুন" : "Sign In"}
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#849184]">
              {bn
                ? "AgriLink ব্যবহার চালিয়ে যেতে আপনার অ্যাকাউন্টের তথ্য লিখুন।"
                : "Enter your account details to continue your AgriLink journey."}
            </p>

            {error && (
              <div className="mt-7 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#405343]">
                  {bn ? "ইমেইল ঠিকানা" : "Email Address"}
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-4 transition focus-within:border-[#78905D] focus-within:ring-2 focus-within:ring-[#78905D]/15">
                  <Mail size={19} className="shrink-0 text-[#78905D]" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full bg-transparent py-4 text-sm text-[#203B2B] outline-none placeholder:text-[#A1AAA0]"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#405343]">
                  {bn ? "পাসওয়ার্ড" : "Password"}
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-4 transition focus-within:border-[#78905D] focus-within:ring-2 focus-within:ring-[#78905D]/15">
                  <Lock size={19} className="shrink-0 text-[#78905D]" />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      bn ? "আপনার পাসওয়ার্ড লিখুন" : "Enter your password"
                    }
                    autoComplete="current-password"
                    required
                    className="w-full bg-transparent py-4 text-sm text-[#203B2B] outline-none placeholder:text-[#A1AAA0]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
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

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#28543A] px-6 py-4 font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-[#1D432D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? bn
                    ? "লগইন হচ্ছে..."
                    : "Signing In..."
                  : bn
                    ? "AgriLink-এ লগইন করুন"
                    : "Sign In to AgriLink"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <div className="my-8 border-t border-[#EDF0E8]" />

            <p className="text-center text-sm text-[#748074]">
              {bn
                ? "আপনার কি অ্যাকাউন্ট নেই?"
                : "Don't have an account?"}{" "}
              <Link
                to="/register"
                className="font-bold text-[#47754A] hover:text-[#28543A]"
              >
                {bn ? "অ্যাকাউন্ট তৈরি করুন" : "Create Account"}
              </Link>
            </p>

            <Link
              to="/"
              className="mt-6 block text-center text-sm font-medium text-[#849184] transition hover:text-[#28543A]"
            >
              {bn ? "← হোম পেজে ফিরে যান" : "← Back to Home"}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Login;
