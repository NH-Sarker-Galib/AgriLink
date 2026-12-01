
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  UserRound,
  Camera,
  Upload,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Phone,
  MapPin,
  Navigation,
  Save,
  LocateFixed,
  Lock,
  Unlock
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const DEFAULT_CENTER = [23.8103, 90.4125];

const markerIcon = new L.DivIcon({
  className: "",
  html: `
    <div style="
      width:38px;
      height:38px;
      border-radius:50%;
      background:#28543A;
      border:3px solid white;
      display:flex;
      justify-content:center;
      align-items:center;
      color:white;
      font-size:20px;
      box-shadow:0 2px 8px #0005;
    ">📍</div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 19]
});

const validCoordinates = (lat, lng) =>
  Number.isFinite(Number(lat)) &&
  Number.isFinite(Number(lng)) &&
  Number(lat) >= -90 &&
  Number(lat) <= 90 &&
  Number(lng) >= -180 &&
  Number(lng) <= 180;

function MapSelector({ position, onChange }) {
  useMapEvents({
    click(event) {
      onChange({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng
      });
    }
  });

  return (
    <Marker
      position={[position.latitude, position.longitude]}
      icon={markerIcon}
      draggable
      eventHandlers={{
        dragend(event) {
          const point = event.target.getLatLng();

          onChange({
            latitude: point.lat,
            longitude: point.lng
          });
        }
      }}
    >
      <Popup>
        Selected Farm / Home Location
      </Popup>
    </Marker>
  );
}

export default function ProfileSettings() {
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();

  const bn = language === "bn";

  const fileInputRef = useRef(null);

  const tr = (english, bangla) => bn ? bangla : english;

  const apiRoot = (
    api.defaults.baseURL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const [position, setPosition] = useState(null);
  const [locationPublic, setLocationPublic] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [detecting, setDetecting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentPicture = user?.profile_picture
    ? user.profile_picture.startsWith("http")
      ? user.profile_picture
      : `${apiRoot}${user.profile_picture}`
    : null;

  // LOAD PROFILE
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await api.get("/auth/profile");

        if (!active) return;

        const data = response.data.user;

        setForm({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || ""
        });

        updateUser(data);

        const location = await api.get("/location/me");

        if (!active) return;

        const saved = location.data.location;

        if (
          validCoordinates(
            saved.latitude,
            saved.longitude
          )
        ) {
          setPosition({
            latitude: Number(saved.latitude),
            longitude: Number(saved.longitude)
          });
        }

        setLocationPublic(Boolean(saved.locationPublic));

      } catch (err) {
        console.error("Profile loading error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            tr("Unable to load profile.", "প্রোফাইল লোড করা যায়নি।")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  };

  // SELECT IMAGE
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) return;

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowed.includes(file.type)) {
      setError(
        tr(
          "Only JPG, PNG or WEBP images are allowed.",
          "শুধু JPG, PNG অথবা WEBP ছবি ব্যবহার করুন।"
        )
      );

      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError(
        tr(
          "Image must be 2 MB or smaller.",
          "ছবির সাইজ সর্বোচ্চ 2 MB হতে পারবে।"
        )
      );

      event.target.value = "";
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // UPLOAD PROFILE PICTURE
  const handleUpload = async () => {
    if (!selectedFile || uploading) return;

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("profile_picture", selectedFile);

      const response = await api.put(
        "/auth/profile-picture",
        formData
      );

      updateUser(response.data.user);

      setSelectedFile(null);

      if (preview) URL.revokeObjectURL(preview);

      setPreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess(
        tr(
          "Profile picture updated successfully.",
          "প্রোফাইল ছবি সফলভাবে পরিবর্তন হয়েছে।"
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        tr("Unable to update picture.", "ছবি আপডেট করা যায়নি।")
      );
    } finally {
      setUploading(false);
    }
  };

  // DETECT GPS
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError(
        tr(
          "GPS is not supported by your browser.",
          "আপনার Browser GPS সাপোর্ট করে না।"
        )
      );
      return;
    }

    setDetecting(true);
    setError("");
    setSuccess("");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        const latitude = result.coords.latitude;
        const longitude = result.coords.longitude;

        setPosition({
          latitude,
          longitude
        });

        setDetecting(false);

        setSuccess(
          tr(
            "Location detected. Save your profile to confirm it.",
            "Location পাওয়া গেছে। Save Profile চাপ দিয়ে সংরক্ষণ করুন।"
          )
        );
      },
      (geoError) => {
        setDetecting(false);

        setError(
          geoError.code === 1
            ? tr(
                "Location permission denied. Allow browser location access.",
                "Browser থেকে Location Permission দিন।"
              )
            : tr(
                "Unable to detect location. Try again.",
                "Location পাওয়া যায়নি। আবার চেষ্টা করুন।"
              )
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 60000
      }
    );
  };

  // SAVE PROFILE AND LOCATION
  const handleSave = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (
      form.name.trim().length < 2 ||
      !form.phone.trim() ||
      form.address.trim().length < 3
    ) {
      setError(
        tr(
          "Please enter valid name, phone and address.",
          "সঠিক নাম, ফোন নম্বর ও ঠিকানা লিখুন।"
        )
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.put("/auth/profile", {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim()
      });

      let updatedUser = response.data.user;

      if (position) {
        await api.put("/location/me", {
          latitude: Number(position.latitude),
          longitude: Number(position.longitude),
          locationPublic
        });

        updatedUser = {
          ...updatedUser,
          latitude: position.latitude,
          longitude: position.longitude,
          location_public: locationPublic
        };
      }

      updateUser(updatedUser);

      setSuccess(
        tr(
          "Profile and location updated successfully.",
          "প্রোফাইল ও Location সফলভাবে আপডেট হয়েছে।"
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        tr(
          "Unable to save changes.",
          "পরিবর্তন সংরক্ষণ করা যায়নি।"
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const removePreview = () => {
    if (preview) URL.revokeObjectURL(preview);

    setPreview(null);
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F4]">
        <Loader2 className="animate-spin text-[#28543A]" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F4] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">

        <Link
          to={
            user?.role === "farmer"
              ? "/farmer-dashboard"
              : "/customer-dashboard"
          }
          className="mb-7 inline-flex items-center gap-2 font-semibold text-[#28543A]"
        >
          <ArrowLeft size={18} />
          {tr("Back to Dashboard", "ড্যাশবোর্ডে ফিরে যান")}
        </Link>

        <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

          {/* HEADER */}
          <div className="bg-[#244B35] px-6 py-8 text-white sm:px-10">

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <UserRound size={26} />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#E8D59A]">
                  AGRILINK ACCOUNT
                </p>

                <h1 className="mt-1 text-2xl font-bold">
                  {tr("Profile Settings", "প্রোফাইল সেটিংস")}
                </h1>
              </div>
            </div>

            <p className="mt-3 text-sm text-white/70">
              {tr(
                "Manage your personal information and farm location.",
                "আপনার ব্যক্তিগত তথ্য ও Farm Location আপডেট করুন।"
              )}
            </p>

          </div>

          <div className="space-y-9 p-6 sm:p-10">

            {/* PROFILE PICTURE */}

            <section className="flex flex-col items-center">

              <div className="relative">

                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-green-100 bg-green-50">

                  {preview || currentPicture ? (
                    <img
                      src={preview || currentPicture}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={60} className="text-green-700" />
                  )}

                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#28543A] text-white"
                >
                  <Camera size={18} />
                </button>

              </div>

              <h2 className="mt-4 text-xl font-bold text-gray-800">
                {form.name}
              </h2>

              <p className="text-sm text-gray-500">
                {user?.email}
              </p>

              <span className="mt-2 rounded-full bg-green-50 px-4 py-1.5 text-xs font-bold capitalize text-green-800">
                {user?.role}
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              {selectedFile && (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                  <span className="text-xs text-gray-600">
                    {selectedFile.name}
                  </span>

                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={uploading}
                    className="rounded-lg bg-[#28543A] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {uploading ? "Uploading..." : "Upload Picture"}
                  </button>

                  <button
                    type="button"
                    onClick={removePreview}
                    className="text-xs font-semibold text-red-600"
                  >
                    Cancel
                  </button>
                </div>
              )}

            </section>

            {/* PROFILE FORM */}

            <form onSubmit={handleSave} className="space-y-6">

              <div className="border-b border-gray-100 pb-4">
                <h2 className="text-lg font-bold text-[#203B2B]">
                  {tr("Personal Information", "ব্যক্তিগত তথ্য")}
                </h2>
              </div>

              {/* NAME */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  {tr("Full Name", "সম্পূর্ণ নাম")}
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    value={form.name}
                    onChange={e => updateField("name", e.target.value)}
                    maxLength={80}
                    required
                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none focus:border-[#78905D]"
                    placeholder="Your full name"
                  />
                </div>
              </div>

              {/* PHONE */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  {tr("Phone Number", "ফোন নম্বর")}
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => updateField("phone", e.target.value)}
                    maxLength={20}
                    required
                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none focus:border-[#78905D]"
                    placeholder="01XXXXXXXXX"
                  />
                </div>
              </div>

              {/* EMAIL */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500"
                />

                <p className="mt-1 text-xs text-gray-400">
                  {tr(
                    "Email address cannot be changed here.",
                    "এখান থেকে Email পরিবর্তন করা যাবে না।"
                  )}
                </p>
              </div>

              {/* ADDRESS */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  {tr("Address", "ঠিকানা")}
                </label>

                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-4 top-4 text-gray-400"
                  />

                  <textarea
                    value={form.address}
                    onChange={e => updateField("address", e.target.value)}
                    rows={3}
                    maxLength={200}
                    required
                    className="w-full resize-y rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none focus:border-[#78905D]"
                    placeholder="Your full address"
                  />
                </div>
              </div>

              {/* LOCATION MAP */}

              <div className="border-t border-gray-100 pt-7">

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-bold text-[#203B2B]">
                      <MapPin className="text-[#548B48]" />
                      {tr("Farm / Home Location", "Farm / Home Location")}
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      {tr(
                        "Click on the map or drag the marker to select your location.",
                        "Map-এ Click করুন অথবা Marker Drag করে Location নির্বাচন করুন।"
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={detectLocation}
                    disabled={detecting}
                    className="flex items-center gap-2 rounded-xl bg-[#28543A] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {detecting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <LocateFixed size={16} />
                    )}

                    {tr("Use GPS", "GPS ব্যবহার করুন")}
                  </button>

                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200">

                  <MapContainer
                    key={position
                      ? `${position.latitude}-${position.longitude}`
                      : "default"}
                    center={
                      position
                        ? [position.latitude, position.longitude]
                        : DEFAULT_CENTER
                    }
                    zoom={position ? 15 : 7}
                    scrollWheelZoom
                    style={{
                      height: "380px",
                      width: "100%"
                    }}
                  >

                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {position && (
                      <MapSelector
                        position={position}
                        onChange={setPosition}
                      />
                    )}

                  </MapContainer>

                </div>

                {!position && (
                  <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                    {tr(
                      "No saved coordinates yet. Select a location on the map or use GPS.",
                      "এখনো Location Save করা হয়নি। Map থেকে নির্বাচন করুন অথবা GPS ব্যবহার করুন।"
                    )}
                  </p>
                )}

                {position && (
                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div className="rounded-xl bg-[#F5F8F1] p-3">
                      <p className="text-xs text-gray-500">Latitude</p>
                      <p className="mt-1 break-all font-bold text-[#28543A]">
                        {position.latitude.toFixed(7)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F5F8F1] p-3">
                      <p className="text-xs text-gray-500">Longitude</p>
                      <p className="mt-1 break-all font-bold text-[#28543A]">
                        {position.longitude.toFixed(7)}
                      </p>
                    </div>

                  </div>
                )}

                {/* LOCATION PRIVACY */}

                <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4">

                  <input
                    type="checkbox"
                    checked={locationPublic}
                    onChange={e => setLocationPublic(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-green-700"
                  />

                  <div>
                    <span className="flex items-center gap-2 font-semibold text-[#28543A]">
                      {locationPublic ? (
                        <Unlock size={16} />
                      ) : (
                        <Lock size={16} />
                      )}

                      {tr(
                        "Share my location publicly",
                        "আমার Location Public-এ দেখান"
                      )}
                    </span>

                    <p className="mt-1 text-xs text-gray-500">
                      {tr(
                        "When enabled, your location may appear on the public service map.",
                        "চালু করলে আপনার অবস্থান Public Service Map-এ দেখা যাবে।"
                      )}
                    </p>
                  </div>

                </label>

              </div>

              {/* ALERTS */}

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={19} className="shrink-0" />
                  {error}
                </div>
              )}

              {success && (
                <div className="flex items-start gap-2 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-800">
                  <CheckCircle2 size={19} className="shrink-0" />
                  {success}
                </div>
              )}

              {/* SAVE */}

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#28543A] px-6 py-4 font-bold text-white transition hover:bg-green-900 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    {tr("Saving...", "সংরক্ষণ হচ্ছে...")}
                  </>
                ) : (
                  <>
                    <Save size={19} />
                    {tr("Save Profile Changes", "প্রোফাইল আপডেট করুন")}
                  </>
                )}
              </button>

            </form>

            <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
              <ShieldCheck size={21} className="shrink-0" />
              <p>
                {tr(
                  "Your personal information is stored securely. Location sharing is optional.",
                  "আপনার ব্যক্তিগত তথ্য নিরাপদে সংরক্ষিত থাকবে। Location Sharing ঐচ্ছিক।"
                )}
              </p>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
