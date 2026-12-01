let cachedCountries = null;
let cacheTime = 0;

const FALLBACK_COUNTRIES = [
  { name: "Bangladesh", code: "BD", dialCode: "+880", flag: "🇧🇩" },
  { name: "India", code: "IN", dialCode: "+91", flag: "🇮🇳" },
  { name: "Pakistan", code: "PK", dialCode: "+92", flag: "🇵🇰" },
  { name: "Nepal", code: "NP", dialCode: "+977", flag: "🇳🇵" },
  { name: "Bhutan", code: "BT", dialCode: "+975", flag: "🇧🇹" },
  { name: "Sri Lanka", code: "LK", dialCode: "+94", flag: "🇱🇰" },
  { name: "United States", code: "US", dialCode: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "GB", dialCode: "+44", flag: "🇬🇧" },
  { name: "Canada", code: "CA", dialCode: "+1", flag: "🇨🇦" },
  { name: "Australia", code: "AU", dialCode: "+61", flag: "🇦🇺" },
  { name: "Saudi Arabia", code: "SA", dialCode: "+966", flag: "🇸🇦" },
  { name: "United Arab Emirates", code: "AE", dialCode: "+971", flag: "🇦🇪" },
  { name: "Malaysia", code: "MY", dialCode: "+60", flag: "🇲🇾" },
  { name: "Singapore", code: "SG", dialCode: "+65", flag: "🇸🇬" },
  { name: "China", code: "CN", dialCode: "+86", flag: "🇨🇳" },
  { name: "Japan", code: "JP", dialCode: "+81", flag: "🇯🇵" },
  { name: "Germany", code: "DE", dialCode: "+49", flag: "🇩🇪" },
  { name: "France", code: "FR", dialCode: "+33", flag: "🇫🇷" }
];

const getCountries = async (_req, res) => {
  try {
    const now = Date.now();

    if (cachedCountries && now - cacheTime < 86400000) {
      return res.json({
        success: true,
        source: "cache",
        countries: cachedCountries
      });
    }

    const response = await fetch(
      "https://restcountries.com/v3.1/all?fields=name,cca2,idd,flags"
    );

    if (!response.ok) {
      throw new Error("Country API unavailable");
    }

    const data = await response.json();

    const countries = data
      .map((country) => {
        const root = country.idd?.root || "";
        const suffix = country.idd?.suffixes || [];

        const dialCode = root
          ? root + (suffix.length === 1 ? suffix[0] : "")
          : "";

        return {
          name: country.name?.common || "",
          code: country.cca2 || "",
          dialCode,
          flag: country.flags?.emoji || ""
        };
      })
      .filter((country) => country.name && country.code)
      .sort((a, b) => a.name.localeCompare(b.name));

    cachedCountries = countries;
    cacheTime = now;

    return res.json({
      success: true,
      source: "restcountries",
      countries
    });
  } catch (error) {
    console.error("Country API:", error.message);

    return res.json({
      success: true,
      source: "fallback",
      countries: FALLBACK_COUNTRIES
    });
  }
};

module.exports = { getCountries };