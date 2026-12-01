
import { useEffect, useState, useCallback, useMemo } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  MapPin,
  Navigation,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  Users,
  LocateFixed,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const DEFAULT_CENTER = [23.8103, 90.4125];

const createIcon = (emoji, background) =>
  new L.DivIcon({
    className: "",
    html: `
      <div style="
        background:${background};
        color:white;
        border:3px solid white;
        border-radius:50%;
        width:38px;
        height:38px;
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:19px;
        box-shadow:0 2px 8px #0004;
      ">${emoji}</div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });

const farmerIcon = createIcon("🌾", "#28543A");
const customerIcon = createIcon("🛒", "#B7791F");
const myLocationIcon = createIcon("📍", "#2563EB");
const hubIcon = createIcon("🏢", "#7C3AED");

function validCoordinates(latitude, longitude) {
  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined
  ) {
    return false;
  }

  const lat = Number(latitude);
  const lng = Number(longitude);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function MapCenter({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo(center, 13, {
        duration: 0.8,
      });
    }
  }, [center, map]);

  return null;
}

export default function ServicePoints() {
  const { isAuthenticated } = useAuth();
  const { language } = useLanguage();

  const bn = language === "bn";

  const tr = (english, bangla) =>
    bn ? bangla : english;

  const [points, setPoints] = useState([]);
  const [myLocation, setMyLocation] = useState(null);
  const [sharing, setSharing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load user's saved location and nearby public points.
  const loadPoints = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      let referenceLocation = null;

      if (isAuthenticated) {
        const mine = await api.get("/location/me");

        const location = mine.data?.location || null;

        setMyLocation(location);
        setSharing(Boolean(location?.locationPublic));

        if (
          validCoordinates(
            location?.latitude,
            location?.longitude
          )
        ) {
          referenceLocation = {
            latitude: Number(location.latitude),
            longitude: Number(location.longitude),
          };
        }
      } else {
        setMyLocation(null);
        setSharing(false);
      }

      const response = await api.get("/location/points", {
        params: referenceLocation || {},
      });

      const receivedPoints = Array.isArray(
        response.data?.points
      )
        ? response.data.points
        : [];

      const validPoints = receivedPoints.filter((point) =>
        validCoordinates(
          point.latitude,
          point.longitude
        )
      );

      // API sorts by distance. This fallback also sorts locally
      // when a reference location and distance values are available.
      if (referenceLocation) {
        validPoints.sort((a, b) => {
          const distanceA = Number(a.distanceKm);
          const distanceB = Number(b.distanceKm);

          if (
            Number.isFinite(distanceA) &&
            Number.isFinite(distanceB)
          ) {
            return distanceA - distanceB;
          }

          return 0;
        });
      }

      setPoints(validPoints);
    } catch (err) {
      console.error(
        "Service point loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
          tr(
            "Unable to load service points.",
            "সার্ভিস পয়েন্ট লোড করা যায়নি।"
          )
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, bn]);

  useEffect(() => {
    loadPoints();
  }, [loadPoints]);

  // Detect and save the current GPS location.
  const saveMyLocation = () => {
    if (!isAuthenticated) {
      setError(
        tr(
          "Please sign in to save your location.",
          "আপনার Location Save করতে Login করুন।"
        )
      );
      return;
    }

    if (!navigator.geolocation) {
      setError(
        tr(
          "Your browser does not support GPS location.",
          "আপনার Browser GPS Location সাপোর্ট করে না।"
        )
      );
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
          await api.put("/location/me", {
            latitude,
            longitude,
            locationPublic: sharing,
          });

          setMyLocation((previous) => ({
            ...previous,
            latitude,
            longitude,
            locationPublic: sharing,
          }));

          setMessage(
            tr(
              "Your GPS location was saved successfully.",
              "আপনার GPS Location সফলভাবে সংরক্ষণ করা হয়েছে।"
            )
          );

          await loadPoints();
        } catch (err) {
          setError(
            err.response?.data?.message ||
              tr(
                "Unable to save your location.",
                "আপনার Location সংরক্ষণ করা যায়নি।"
              )
          );
        } finally {
          setSaving(false);
        }
      },
      (geoError) => {
        let errorMessage;

        if (geoError.code === 1) {
          errorMessage = tr(
            "Location permission denied. Allow location access in your browser.",
            "Location Permission দেওয়া হয়নি। Browser থেকে Location Access অনুমতি দিন।"
          );
        } else if (geoError.code === 2) {
          errorMessage = tr(
            "Your current location is unavailable.",
            "আপনার বর্তমান Location পাওয়া যাচ্ছে না।"
          );
        } else {
          errorMessage = tr(
            "Location request timed out. Please try again.",
            "Location শনাক্ত করতে সময় বেশি লাগছে। আবার চেষ্টা করুন।"
          );
        }

        setError(errorMessage);
        setSaving(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 60000,
      }
    );
  };

  // Enable or disable public location sharing.
  const toggleSharing = async (checked) => {
    setError("");
    setMessage("");

    if (
      !myLocation ||
      !validCoordinates(
        myLocation.latitude,
        myLocation.longitude
      )
    ) {
      setMessage(
        tr(
          "First detect and save your GPS location.",
          "প্রথমে আপনার GPS Location শনাক্ত করে Save করুন।"
        )
      );
      return;
    }

    setSaving(true);

    try {
      await api.put("/location/me", {
        latitude: Number(myLocation.latitude),
        longitude: Number(myLocation.longitude),
        locationPublic: checked,
      });

      setSharing(checked);

      setMyLocation((previous) => ({
        ...previous,
        locationPublic: checked,
      }));

      setMessage(
        checked
          ? tr(
              "Your location is now visible on the public map.",
              "আপনার Location এখন Public Map-এ দেখা যাবে।"
            )
          : tr(
              "Your location is now private.",
              "আপনার Location এখন Private করা হয়েছে।"
            )
      );

      await loadPoints();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          tr(
            "Unable to update sharing settings.",
            "Sharing Settings আপডেট করা যায়নি।"
          )
      );
    } finally {
      setSaving(false);
    }
  };

  // Disable public sharing without deleting saved GPS coordinates.
  const disableSharing = async () => {
    if (!isAuthenticated) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.delete("/location/me/sharing");

      setSharing(false);

      setMyLocation((previous) =>
        previous
          ? {
              ...previous,
              locationPublic: false,
            }
          : previous
      );

      setMessage(
        tr(
          "Your public location sharing has been disabled.",
          "আপনার Public Location Sharing বন্ধ করা হয়েছে।"
        )
      );

      await loadPoints();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          tr(
            "Unable to disable location sharing.",
            "Location Sharing বন্ধ করা যায়নি।"
          )
      );
    } finally {
      setSaving(false);
    }
  };

  const validPoints = useMemo(
    () =>
      points.filter((point) =>
        validCoordinates(
          point.latitude,
          point.longitude
        )
      ),
    [points]
  );

  const hasMyLocation = validCoordinates(
    myLocation?.latitude,
    myLocation?.longitude
  );

  const mapCenter = useMemo(() => {
    if (hasMyLocation) {
      return [
        Number(myLocation.latitude),
        Number(myLocation.longitude),
      ];
    }

    if (validPoints.length > 0) {
      return [
        Number(validPoints[0].latitude),
        Number(validPoints[0].longitude),
      ];
    }

    return DEFAULT_CENTER;
  }, [hasMyLocation, myLocation, validPoints]);

  const farmers = validPoints.filter(
    (point) => point.role === "farmer"
  );

  const customers = validPoints.filter(
    (point) => point.role === "customer"
  );

  return (
    <main className="min-h-screen bg-[#FAF9F4] px-5 py-10 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF4E9] px-4 py-2 text-sm font-semibold text-[#28543A]">
            <MapPin size={16} />
            AgriLink Service Points
          </div>

          <h1 className="mt-5 text-3xl font-bold text-[#203B2B] sm:text-4xl">
            {tr(
              "Farmers, Customers & AgriLink Hub",
              "কৃষক, ক্রেতা ও AgriLink Hub"
            )}
          </h1>
          <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-800">
            🏢 Mugda Tower, Green Model Town, Mugda, Motijheel, Dhaka
          </p>

          <p className="mt-3 max-w-2xl leading-7 text-[#748074]">
            {tr(
              "Find participating farmers and customers on the map. Locations are displayed only when users enable public sharing.",
              "Map-এ অংশগ্রহণকারী কৃষক ও ক্রেতাদের অবস্থান দেখুন। ব্যবহারকারী নিজে Location Sharing চালু করলেই তাঁর অবস্থান দেখা যাবে।"
            )}
          </p>
        </div>

        {/* User Location Settings */}
        {isAuthenticated && (
          <section className="mb-7 rounded-3xl border border-[#E5E8DE] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div>
                <h2 className="text-xl font-bold text-[#203B2B]">
                  {tr(
                    "Your Location Settings",
                    "আপনার Location Settings"
                  )}
                </h2>

                <p className="mt-2 text-sm text-[#849184]">
                  {tr(
                    "Detect your GPS location and choose whether to display it publicly.",
                    "আপনার GPS Location শনাক্ত করুন এবং Public Map-এ দেখাবেন কি না সেটি নির্বাচন করুন।"
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={saveMyLocation}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#28543A] px-6 py-3 font-semibold text-white transition hover:bg-[#1D432D] disabled:opacity-50"
              >
                <Navigation size={17} />

                {saving
                  ? tr("Saving...", "সংরক্ষণ হচ্ছে...")
                  : tr(
                      "Detect & Save My Location",
                      "আমার Location শনাক্ত করুন"
                    )}
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-[#F5F6F0] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 text-[#47754A]"
                  size={22}
                />

                <div>
                  <p className="font-semibold text-[#28543A]">
                    {tr(
                      "Share my location publicly",
                      "আমার Location Map-এ দেখান"
                    )}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#849184]">
                    {tr(
                      "Your name, role and address may be visible to other visitors.",
                      "আপনার নাম, ভূমিকা ও ঠিকানা অন্য Map ব্যবহারকারীরা দেখতে পারবেন।"
                    )}
                  </p>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={sharing}
                  onChange={(event) =>
                    toggleSharing(event.target.checked)
                  }
                  disabled={saving}
                  className="h-5 w-5 accent-[#28543A]"
                />

                <span className="text-sm font-bold text-[#28543A]">
                  {sharing
                    ? tr("Sharing ON", "চালু")
                    : tr("Sharing OFF", "বন্ধ")}
                </span>
              </label>
            </div>

            {hasMyLocation && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#849184]">
                <LocateFixed size={15} />

                {tr(
                  "Saved coordinates:",
                  "সংরক্ষিত Coordinates:"
                )}

                {Number(myLocation.latitude).toFixed(6)},
                {" "}
                {Number(myLocation.longitude).toFixed(6)}
              </div>
            )}

            <button
              type="button"
              onClick={disableSharing}
              disabled={saving || !sharing}
              className="mt-4 text-sm font-semibold text-red-600 hover:underline disabled:opacity-40"
            >
              {tr(
                "Turn off location sharing",
                "Location Sharing বন্ধ করুন"
              )}
            </button>
          </section>
        )}

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span>{error}</span>
          </div>
        )}

        {/* Success */}
        {message && (
          <div className="mb-5 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Map */}
        <section className="overflow-hidden rounded-3xl border border-[#E5E8DE] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-[#EDF0E8] p-5 sm:flex-row sm:items-center sm:px-7">
            <div>
              <h2 className="text-xl font-bold text-[#203B2B]">
                {tr(
                  "Live Service Point Map",
                  "সার্ভিস পয়েন্ট ম্যাপ"
                )}
              </h2>

              <p className="mt-1 text-sm text-[#849184]">
                {loading
                  ? tr(
                      "Loading map points...",
                      "Map Location লোড হচ্ছে..."
                    )
                  : `${validPoints.length} ${tr(
                      "shared locations",
                      "টি Shared Location"
                    )}`}
              </p>

              {hasMyLocation && validPoints.some(
                (point) =>
                  Number.isFinite(Number(point.distanceKm))
              ) && (
                <p className="mt-1 text-xs font-medium text-[#47754A]">
                  {tr(
                    "Sorted by nearest distance from your saved location.",
                    "আপনার সংরক্ষিত Location থেকে কাছের পয়েন্ট আগে দেখানো হচ্ছে।"
                  )}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={loadPoints}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D8E1D4] px-4 py-2.5 text-sm font-semibold text-[#28543A] hover:bg-[#EEF4E9] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />

              {tr("Refresh Map", "ম্যাপ রিফ্রেশ")}
            </button>
          </div>

          <div className="h-[520px] w-full">
            <MapContainer
              center={mapCenter}
              zoom={
                validPoints.length || hasMyLocation
                  ? 11
                  : 7
              }
              scrollWheelZoom
              className="h-full w-full"
            >
              <MapCenter center={mapCenter} />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Public Service Points */}
              {validPoints.map((point) => (
                <Marker
                  key={point.id}
                  position={[
                    Number(point.latitude),
                    Number(point.longitude),
                  ]}
                  icon={
                    point.role === "hub"
                      ? hubIcon
                      : point.role === "farmer"
                        ? farmerIcon
                        : customerIcon
                  }
                >
                  <Popup>
                    <div className="min-w-36">
                      <strong>{point.name}</strong>

                      <p className="mt-1 capitalize">
                        {point.role === "hub"
                          ? tr("AgriLink Service Hub", "AgriLink সার্ভিস হাব")
                          : point.role === "farmer"
                            ? tr("Farmer", "কৃষক")
                            : tr("Customer", "ক্রেতা")}
                      </p>

                      {point.address && (
                        <p className="mt-1 text-xs">
                          {point.address}
                        </p>
                      )}

                      {point.role === "hub" && (
                        <p className="mt-2 text-xs font-semibold text-violet-700">
                          {tr("Collection & Service Point", "পণ্য সংগ্রহ ও সেবা কেন্দ্র")}
                        </p>
                      )}

                      {Number.isFinite(
                        Number(point.distanceKm)
                      ) && (
                        <p className="mt-2 text-xs font-semibold text-[#28543A]">
                          {tr("Distance:", "দূরত্ব:")}{" "}
                          {Number(point.distanceKm).toFixed(2)} km
                        </p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Private user location */}
              {hasMyLocation && !sharing && (
                <Marker
                  position={[
                    Number(myLocation.latitude),
                    Number(myLocation.longitude),
                  ]}
                  icon={myLocationIcon}
                >
                  <Popup>
                    <strong>
                      {tr(
                        "Your saved location",
                        "আপনার সংরক্ষিত Location"
                      )}
                    </strong>

                    <p className="mt-1 text-xs">
                      {tr(
                        "Only you can see this marker.",
                        "এই Marker শুধু আপনিই দেখতে পারবেন।"
                      )}
                    </p>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>

          {/* Map Statistics */}
          <div className="grid gap-4 border-t border-[#EDF0E8] p-5 sm:grid-cols-2 lg:grid-cols-3 sm:p-7">
            <div className="flex items-center gap-3 rounded-2xl bg-[#EEF4E9] p-4">
              <span className="text-2xl">🌾</span>

              <div>
                <p className="font-bold text-[#28543A]">
                  {tr("Farmers", "কৃষক")}
                </p>

                <p className="text-sm text-[#748074]">
                  {farmers.length}{" "}
                  {tr(
                    "shared locations",
                    "টি Shared Location"
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-[#FFF5E8] p-4">
              <span className="text-2xl">🛒</span>

              <div>
                <p className="font-bold text-[#9A682A]">
                  {tr("Customers", "ক্রেতা")}
                </p>

                <p className="text-sm text-[#748074]">
                  {customers.length}{" "}
                  {tr(
                    "shared locations",
                    "টি Shared Location"
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-violet-50 p-4">
              <span className="text-2xl">🏢</span>
              <div>
                <p className="font-bold text-violet-800">AgriLink Hub</p>
                <p className="text-sm text-violet-700">Mugda Tower, Green Model Town</p>
              </div>
            </div>
          </div>
        </section>

        {!isAuthenticated && (
          <p className="mt-5 flex items-center gap-2 text-sm text-[#748074]">
            <Users size={17} />

            {tr(
              "Sign in to share your own service point.",
              "নিজের Service Point Share করতে Login করুন।"
            )}
          </p>
        )}
      </div>
    </main>
  );
}
