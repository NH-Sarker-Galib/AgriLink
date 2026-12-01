
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Sprout,
  ShoppingBasket,
  ShieldCheck,
  Handshake,
  CheckCircle2,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

function Home() {
  const { language } = useLanguage();
  const bn = language === "bn";

  const benefits = [
    {
      icon: Sprout,
      title: bn ? "খামার থেকে সরাসরি তাজা ফসল" : "Fresh from the Farm",
      description: bn
        ? "বাংলাদেশের স্থানীয় কৃষকদের কাছ থেকে মৌসুমি ফসল সরাসরি সংগ্রহ করুন।"
        : "Discover seasonal crops directly from local Bangladeshi farmers.",
    },
    {
      icon: Handshake,
      title: bn ? "ন্যায্য মূল্য" : "Fair Prices",
      description: bn
        ? "কৃষকদের সাথে সরাসরি যোগাযোগ করুন এবং অপ্রয়োজনীয় মধ্যস্বত্বভোগী এড়িয়ে চলুন।"
        : "Connect directly with farmers and reduce unnecessary middlemen.",
    },
    {
      icon: ShieldCheck,
      title: bn ? "বিশ্বস্ত কৃষক" : "Trusted Farmers",
      description: bn
        ? "আপনার খাবার কোথা থেকে আসে এবং কারা উৎপাদন করেন তা জানুন।"
        : "Know where your food comes from and who grows it.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: bn ? "ফসল খুঁজুন" : "Explore Crops",
      description: bn
        ? "স্থানীয় কৃষকদের তাজা মৌসুমি ফসল দেখুন।"
        : "Browse fresh seasonal produce from local farmers.",
    },
    {
      number: "02",
      title: bn ? "আগাম বুকিং করুন" : "Pre-book Your Harvest",
      description: bn
        ? "আপনার প্রয়োজনীয় পরিমাণ নির্বাচন করে ফসল সংরক্ষণ করুন।"
        : "Choose your quantity and reserve your fresh produce.",
    },
    {
      number: "03",
      title: bn ? "কৃষকদের সাথে যুক্ত হন" : "Connect with Farmers",
      description: bn
        ? "আপনার বুকিং সরাসরি কৃষকের কাছে পৌঁছে যাবে।"
        : "Your booking goes directly to the farmer.",
    },
  ];

  return (
    <main className="overflow-hidden bg-[#FAF9F4] text-[#203B2B]">
      {/* Hero Section */}
      <section className="relative px-5 pb-16 pt-12 sm:px-8 lg:px-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D9E5D8] bg-[#EEF4E9] px-4 py-2 text-sm font-medium text-[#426B45]">
              <Sprout size={17} />
              {bn
                ? "উন্নত খাদ্য ভবিষ্যৎ গড়ে তুলছি"
                : "Growing a Better Food Future"}
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              {bn ? "খামার থেকে" : "From Farm"}
              <br />
              <span className="text-[#56834D]">
                {bn ? "আপনার ঘরে।" : "to Home."}
              </span>
              <br />
              <span className="font-medium text-[#B78A36]">
                {bn ? "ন্যায্য দাম, তাজা ফসল।" : "Fair & Fresh."}
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-[#657267] sm:text-lg">
              {bn
                ? "বাংলাদেশের কৃষক ও পরিবারের মধ্যে আরও ভালো সংযোগ তৈরি করি। তাজা ফসল সংগ্রহ করুন, স্থানীয় কৃষিকে সহায়তা করুন এবং সরাসরি খামার থেকে ন্যায্য মূল্যে পণ্য উপভোগ করুন।"
                : "A better connection between Bangladesh's farmers and families. Discover fresh harvests, support local agriculture, and enjoy fair prices directly from the farm."}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/crops"
                className="inline-flex items-center gap-3 rounded-full bg-[#28543A] px-7 py-4 font-semibold text-white shadow-lg shadow-green-900/15 transition hover:-translate-y-1 hover:bg-[#1D432D]"
              >
                {bn ? "তাজা ফসল দেখুন" : "Explore Fresh Crops"}
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/register?role=farmer"
                className="inline-flex items-center gap-2 rounded-full border border-[#C9D5C9] bg-white px-7 py-4 font-semibold text-white transition hover:border-[#28543A] hover:bg-[#F0F5EC]"
              >
                {bn ? "কৃষক হিসেবে যোগ দিন" : "Join as a Farmer"}
                <ArrowUpRight size={18} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#69786B]">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#56834D]" />
                {bn ? "সরাসরি কৃষকের সাথে যোগাযোগ" : "Direct Farm Connection"}
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#56834D]" />
                {bn ? "মৌসুমি তাজা ফসল" : "Seasonal Harvests"}
              </span>
            </div>
          </div>

          {/* Farmer Image */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-5 -top-5 h-40 w-40 rounded-full bg-[#E8D9A9]/50 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#A9C49B]/40 blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] border-[7px] border-white shadow-2xl shadow-[#263F2B]/15">
              <img
                src="/images/hero-farmer.jpg"
                alt={
                  bn
                    ? "সবুজ ধানক্ষেতে কাজ করছেন একজন বাংলাদেশি কৃষক"
                    : "A Bangladeshi farmer working in a green paddy field"
                }
                className="h-[380px] w-full object-cover sm:h-[490px]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#14291C]/65 via-transparent to-transparent" />

              <div className="absolute bottom-7 left-7 right-7 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#EBD69B]">
                  {bn ? "বাংলাদেশের শিকড়ে" : "Rooted in Bangladesh"}
                </p>

                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  {bn
                    ? "প্রতিটি ফসলের রয়েছে একটি গল্প।"
                    : "Every Harvest Has a Story."}
                </h2>

                <p className="mt-2 text-sm text-white/85">
                  {bn
                    ? "যারা আমাদের খাদ্য উৎপাদন করেন, তাদের পাশে আছি।"
                    : "Supporting the hands that feed our nation."}
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl border border-[#E9E9DF] bg-white p-4 shadow-xl sm:-left-10">
              <div className="rounded-xl bg-[#EDF4E8] p-3 text-[#47754A]">
                <Leaf size={25} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#294B35]">
                  {bn ? "খামারের তাজা ফসল" : "Farm Fresh"}
                </p>

                <p className="text-xs text-[#788477]">
                  {bn ? "স্থানীয় কৃষকদের কাছ থেকে" : "From local farmers"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Message */}
      <section className="bg-[#244B35] px-5 py-12 text-white sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 text-center md:flex-row md:text-left">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#D8C58D]">
              {bn ? "আমাদের উদ্দেশ্য" : "Our Purpose"}
            </p>

            <h2 className="mt-3 max-w-2xl text-2xl font-bold leading-snug sm:text-3xl">
              {bn
                ? "কৃষকদের জন্য আরও সুযোগ। পরিবারের জন্য আরও তাজা খাবার।"
                : "Better opportunities for farmers. Fresher choices for families."}
            </h2>
          </div>

          <Link
            to="/crops"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E8D59A] px-6 py-3 font-semibold text-[#29462F] transition hover:bg-white"
          >
            {bn ? "AgriLink সম্পর্কে জানুন" : "Discover AgriLink"}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Benefits */}
      <section className="px-5 py-20 sm:px-8 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
              {bn ? "কেন AgriLink?" : "Why AgriLink?"}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {bn
                ? "কৃষির সাথে যুক্ত হওয়ার সহজ উপায়।"
                : "A simpler way to connect with agriculture."}
            </h2>

            <p className="mt-5 leading-7 text-[#748074]">
              {bn
                ? "আমরা বিশ্বাস করি কৃষকরা ন্যায্য সুযোগ পাওয়ার যোগ্য এবং ক্রেতারা তাজা ও সাশ্রয়ী কৃষিপণ্য পাওয়ার যোগ্য।"
                : "We believe farmers deserve fair opportunities and customers deserve fresh, affordable produce."}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {benefits.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group rounded-3xl border border-[#E6E8DC] bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-[#314D35]/10"
                >
                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4E9] text-[#47754A] transition group-hover:bg-[#28543A] group-hover:text-white">
                    <Icon size={27} />
                  </div>

                  <h3 className="text-xl font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-3 leading-7 text-[#748074]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[#F0F1E7] px-5 py-20 sm:px-8 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#78905D]">
              {bn ? "সহজ প্রক্রিয়া" : "Simple Process"}
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              {bn ? "AgriLink যেভাবে কাজ করে" : "How AgriLink Works"}
            </h2>

            <p className="mt-4 text-[#748074]">
              {bn
                ? "ফসল খোঁজা থেকে শুরু করে আগাম বুকিং পর্যন্ত।"
                : "From discovering a crop to reserving your harvest."}
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                <div className="rounded-3xl border border-[#E0E5D8] bg-[#FAF9F4] p-8">
                  <p className="text-5xl font-bold text-[#D5DDBF]">
                    {step.number}
                  </p>

                  <h3 className="mt-6 text-xl font-bold">
                    {step.title}
                  </h3>

                  <p className="mt-3 leading-7 text-[#748074]">
                    {step.description}
                  </p>
                </div>

                {index !== 2 && (
                  <ArrowRight
                    className="absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 text-[#9AA98A] md:block"
                    size={28}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Farmer CTA */}
      <section className="px-5 py-20 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#DDE8D5]">
          <div className="grid items-center gap-8 px-8 py-12 sm:px-12 lg:grid-cols-2 lg:px-16 lg:py-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-[#47754A]">
                <ShoppingBasket size={17} />
                {bn ? "স্থানীয় কৃষকদের জন্য" : "For Local Farmers"}
              </div>

              <h2 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl">
                {bn ? "আপনার ফসল।" : "Your Harvest."}
                <br />
                {bn ? "আপনার দাম।" : "Your Price."}
                <br />
                {bn ? "আপনার সুযোগ।" : "Your Opportunity."}
              </h2>

              <p className="mt-5 max-w-lg leading-7 text-[#657267]">
                {bn
                  ? "আপনার ফসল ক্রেতাদের আরও কাছে পৌঁছে দিন। ফসলের তালিকা তৈরি করুন, আগাম বুকিং গ্রহণ করুন এবং ক্রেতাদের সাথে সরাসরি সম্পর্ক গড়ে তুলুন।"
                  : "Bring your harvest closer to customers. List your crops, receive pre-bookings, and build direct connections with buyers."}
              </p>

              <Link
                to="/register?role=farmer"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#28543A] px-7 py-4 font-semibold text-white transition hover:bg-[#1D432D]"
              >
                {bn ? "বিক্রি শুরু করুন" : "Start Selling"}
                <ArrowRight size={19} />
              </Link>
            </div>

            <div className="flex justify-center">
              <div className="flex h-56 w-56 items-center justify-center rounded-full bg-[#C4D6B9] sm:h-72 sm:w-72">
                <div className="flex h-40 w-40 items-center justify-center rounded-full bg-[#EAF0E3] text-[#47754A] sm:h-56 sm:w-56">
                  <Sprout size={110} strokeWidth={1.2} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-4xl text-center">
          <Leaf className="mx-auto text-[#78905D]" size={34} />

          <h2 className="mt-5 text-3xl font-bold sm:text-4xl">
            {bn ? "চলুন একসাথে এগিয়ে যাই।" : "Let's Grow Together."}
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#748074]">
            {bn
              ? "প্রতিটি সংযোগ গুরুত্বপূর্ণ। স্থানীয় কৃষকদের সহায়তা করুন এবং বাংলাদেশের জন্য আরও ন্যায্য খাদ্যব্যবস্থা গড়ে তুলতে সাহায্য করুন।"
              : "Every connection matters. Support local farmers and help build a fairer food system for Bangladesh."}
          </p>

          <Link
            to="/crops"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#28543A] px-8 py-4 font-semibold text-white transition hover:-translate-y-1 hover:bg-[#1D432D]"
          >
            {bn ? "উপলব্ধ ফসল দেখুন" : "Explore Available Crops"}
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
