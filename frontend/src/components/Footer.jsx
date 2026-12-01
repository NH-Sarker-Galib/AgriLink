
import { Link } from "react-router-dom";
import {
  Leaf,
  ArrowUpRight,
  Sprout,
  ShoppingBasket,
  MapPin,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

function Footer() {
  const { language } = useLanguage();
  const bn = language === "bn";

  return (
    <footer className="bg-[#1D402C] text-white">
      {/* Main Footer */}
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-4 lg:px-10 lg:py-16">
        {/* Brand */}
        <div className="lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <Leaf size={31} className="text-[#A9C58F]" />
            <span className="text-3xl font-extrabold tracking-tight">
              AgriLink
            </span>
          </Link>

          <p className="mt-6 max-w-md text-sm leading-8 text-white/65">
            {bn
              ? "বাংলাদেশের কৃষকদের সরাসরি পরিবারের সাথে যুক্ত করছে AgriLink। তাজা ফসল সংগ্রহ করুন, স্থানীয় কৃষিকে সহায়তা করুন এবং সবার জন্য একটি ন্যায্য খাদ্যব্যবস্থা গড়ে তুলুন।"
              : "Connecting Bangladesh's farmers directly with families. Discover fresh harvests, support local agriculture, and build a fairer food system for everyone."}
          </p>

          <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-[#D7DFAE]">
            <Sprout size={17} />
            {bn
              ? "খামার থেকে ঘরে – ন্যায্য দাম, তাজা ফসল।"
              : "From Farm to Home – Fair Prices, Fresh Harvests."}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D8C58D]">
            {bn ? "গুরুত্বপূর্ণ লিংক" : "Quick Links"}
          </h3>

          <div className="mt-6 flex flex-col gap-4">
            <Link
              to="/"
              className="text-sm text-white/70 transition hover:translate-x-1 hover:text-white"
            >
              {bn ? "হোম" : "Home"}
            </Link>

            <Link
              to="/crops"
              className="text-sm text-white/70 transition hover:translate-x-1 hover:text-white"
            >
              {bn ? "ফসল দেখুন" : "Browse Crops"}
            </Link>

            <Link
              to="/login"
              className="text-sm text-white/70 transition hover:translate-x-1 hover:text-white"
            >
              {bn ? "লগইন" : "Login"}
            </Link>

            <Link
              to="/register"
              className="text-sm text-white/70 transition hover:translate-x-1 hover:text-white"
            >
              {bn ? "অ্যাকাউন্ট তৈরি করুন" : "Create Account"}
            </Link>
          </div>
        </div>

        {/* Community */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D8C58D]">
            {bn ? "আমাদের কমিউনিটি" : "Our Community"}
          </h3>

          <div className="mt-6 space-y-5">
            {/* Farmers */}
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-white/10 p-2.5 text-[#D8C58D]">
                <Sprout size={19} />
              </div>

              <div>
                <p className="font-semibold">
                  {bn ? "কৃষকদের জন্য" : "For Farmers"}
                </p>

                <p className="mt-1 text-xs leading-6 text-white/55">
                  {bn
                    ? "আপনার ফসলের তালিকা তৈরি করুন এবং ক্রেতাদের সাথে যুক্ত হন।"
                    : "List your harvest and connect with buyers."}
                </p>

                <Link
                  to="/register?role=farmer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#D8C58D] hover:text-white"
                >
                  {bn ? "কৃষক হিসেবে যোগ দিন" : "Join as Farmer"}
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>

            {/* Customers */}
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-white/10 p-2.5 text-[#D8C58D]">
                <ShoppingBasket size={19} />
              </div>

              <div>
                <p className="font-semibold">
                  {bn ? "ক্রেতাদের জন্য" : "For Customers"}
                </p>

                <p className="mt-1 text-xs leading-6 text-white/55">
                  {bn
                    ? "ন্যায্য মূল্যে তাজা কৃষিপণ্য সংগ্রহ করুন।"
                    : "Discover fresh produce at fair prices."}
                </p>

                <Link
                  to="/crops"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#D8C58D] hover:text-white"
                >
                  {bn ? "ফসল দেখুন" : "Explore Crops"}
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 text-center sm:px-8 md:flex-row md:text-left lg:px-10">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} AgriLink.{" "}
            {bn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
          </p>

          <div className="flex items-center gap-2 text-xs text-white/55">
            <MapPin size={14} className="text-[#D8C58D]" />
            {bn
              ? "বাংলাদেশের কৃষি কমিউনিটির জন্য যত্নসহকারে তৈরি।"
              : "Made with care for Bangladesh's agricultural community."}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
