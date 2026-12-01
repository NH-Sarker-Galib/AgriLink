
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Leaf,
  ShoppingBasket,
  LayoutDashboard,
  LogIn,
  UserPlus,
  LogOut,
  Sparkles,
  Languages,
  UserRound,
  Settings,
  MapPin,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getImageUrl } from "../utils/imageUrl";

function ProfileAvatar({ user, size = "h-10 w-10" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = getImageUrl(user?.profile_picture);

  return (
    <div className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-green-200 bg-green-50 text-green-800`}>
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={`${user?.name || "User"} profile`}
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <UserRound className="h-1/2 w-1/2" />
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === "farmer"
      ? "/farmer-dashboard"
      : "/customer-dashboard";

  const closeMenu = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const navLinkClass =
    "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-green-50 hover:text-green-800";

  const LanguageButton = () => (
    <button
      onClick={toggleLanguage}
      className="flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-3 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
      aria-label="Change language"
      title={t("language")}
    >
      <Languages size={17} />
      {language === "en" ? "বাংলা" : "English"}
    </button>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-green-100 bg-[#fffdf7]/95 shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-800 text-white">
            <Leaf size={23} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-green-900 sm:text-2xl">
              Agri<span className="text-amber-500">Link</span>
            </h1>
            <p className="hidden text-[10px] font-medium tracking-wider text-gray-500 sm:block">
              {t("fromFarm")}
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          <Link to="/" className={navLinkClass}>
            {t("home")}
          </Link>

          <Link to="/crops" className={navLinkClass}>
            <ShoppingBasket size={17} />
            {t("browseCrops")}
          </Link>

          <Link to="/service-points" className={navLinkClass}>
            <MapPin size={17} />
            {language === "bn" ? "সার্ভিস পয়েন্ট" : "Service Points"}
          </Link>

          <Link
            to="/recommendations"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#EDF5E7] to-[#F5F1DF] px-4 py-2.5 text-sm font-bold text-[#37613D] transition hover:from-[#DFEED5] hover:to-[#F0E8C9]"
          >
            <Sparkles size={17} className="text-[#9A813D]" />
            {t("aiRecommendations")}
          </Link>

          {isAuthenticated && (
            <>
              <Link to={dashboardPath} className={navLinkClass}>
                <LayoutDashboard size={17} />
                {t("dashboard")}
              </Link>

              <Link to="/profile-settings" className={navLinkClass}>
                <Settings size={17} />
                {language === "bn" ? "প্রোফাইল" : "Profile"}
              </Link>
            </>
          )}

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="ml-2 rounded-xl px-4 py-2.5 text-sm font-bold text-green-800 transition hover:bg-green-50"
              >
                {t("login")}
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-green-800 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-900"
              >
                {t("getStarted")}
              </Link>
            </>
          ) : (
            <div className="ml-3 flex items-center gap-3 border-l border-green-100 pl-4">
              <ProfileAvatar user={user} size="h-10 w-10" />

              <div className="text-right">
                <p className="max-w-32 truncate text-sm font-bold text-gray-800">
                  {user?.name || t("user")}
                </p>
                <p className="text-xs capitalize text-green-700">
                  {user?.role || t("member")}
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl border border-red-100 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={16} />
                {t("logout")}
              </button>
            </div>
          )}

          <LanguageButton />
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageButton />

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-100 text-green-900 transition hover:bg-green-50"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-green-100 bg-[#fffdf7] px-4 py-4 shadow-lg lg:hidden sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <Link to="/" onClick={closeMenu} className={navLinkClass}>
              {t("home")}
            </Link>

            <Link to="/crops" onClick={closeMenu} className={navLinkClass}>
              <ShoppingBasket size={17} />
              {t("browseCrops")}
            </Link>

            <Link
              to="/service-points"
              onClick={closeMenu}
              className={navLinkClass}
            >
              <MapPin size={17} />
              {language === "bn" ? "সার্ভিস পয়েন্ট" : "Service Points"}
            </Link>

            <Link
              to="/recommendations"
              onClick={closeMenu}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#EDF5E7] to-[#F5F1DF] px-4 py-3 text-sm font-bold text-[#37613D]"
            >
              <Sparkles size={18} />
              {t("aiRecommendations")}
              <span className="ml-auto rounded-full bg-white/80 px-2 py-1 text-[10px] font-bold text-[#78905D]">
                SMART
              </span>
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  <LayoutDashboard size={17} />
                  {t("dashboard")}
                </Link>

                <Link
                  to="/profile-settings"
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  <Settings size={17} />
                  {language === "bn" ? "প্রোফাইল সেটিংস" : "Profile Settings"}
                </Link>

                <div className="my-2 flex items-center gap-3 rounded-xl bg-green-50 p-4">
                  <ProfileAvatar user={user} size="h-12 w-12" />
                  <div className="min-w-0">
                    <p className="truncate font-bold text-gray-800">
                      {user?.name || t("user")}
                    </p>
                    <p className="text-sm capitalize text-green-700">
                      {user?.role || t("member")}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600"
                >
                  <LogOut size={17} />
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className={navLinkClass}
                >
                  <LogIn size={17} />
                  {t("login")}
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-green-800 px-4 py-3 text-sm font-bold text-white"
                >
                  <UserPlus size={17} />
                  {t("getStarted")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
