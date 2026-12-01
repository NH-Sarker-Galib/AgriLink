import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import api from "../services/api";

function CountryPhoneField({
  value,
  onChange,
  countryCode,
  onCountryCodeChange,
  language = "en",
}) {
  const bn = language === "bn";

  const [countries, setCountries] = useState([
    { name: "Bangladesh", dialCode: "+880" },
  ]);
  const [loadingCountries, setLoadingCountries] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCountries = async () => {
      try {
        const response = await api.get("/countries");
        const list = Array.isArray(response.data?.countries)
          ? response.data.countries
          : [];

        const validCountries = list
          .filter((item) => item.name && item.dialCode)
          .map((item) => ({
            name: String(item.name),
            dialCode: String(item.dialCode),
          }))
          .sort((a, b) => a.name.localeCompare(b.name));

        if (active && validCountries.length > 0) {
          setCountries(validCountries);

          const bangladesh = validCountries.find(
            (item) => item.name.toLowerCase() === "bangladesh"
          );

          if (bangladesh && !countryCode) {
            onCountryCodeChange(bangladesh.dialCode);
          }
        }
      } catch (error) {
        console.error(
          "Country list loading failed:",
          error.response?.data?.message || error.message
        );
      } finally {
        if (active) setLoadingCountries(false);
      }
    };

    loadCountries();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          value={countryCode}
          onChange={(event) => onCountryCodeChange(event.target.value)}
          aria-label={bn ? "দেশের ফোন কোড" : "Country calling code"}
          disabled={loadingCountries}
          className="w-full rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-3 py-3.5 text-sm text-[#203B2B] outline-none focus:border-[#78905D] sm:w-[48%]"
        >
          {countries.map((country) => (
            <option
              key={`${country.name}-${country.dialCode}`}
              value={country.dialCode}
            >
              {country.name} ({country.dialCode})
            </option>
          ))}
        </select>

        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#DCE5D8] bg-[#FAFBF8] px-4 focus-within:border-[#78905D] focus-within:ring-2 focus-within:ring-[#78905D]/15">
          <Phone size={18} className="shrink-0 text-[#78905D]" />

          <input
            type="tel"
            name="phone"
            value={value}
            onChange={(event) =>
              onChange(event.target.value.replace(/[^\d\s()-]/g, ""))
            }
            placeholder={
              countryCode === "+880"
                ? "1XXXXXXXXX"
                : bn
                  ? "ফোন নম্বর লিখুন"
                  : "Enter phone number"
            }
            autoComplete="tel-national"
            required
            inputMode="tel"
            className="w-full bg-transparent py-3.5 text-sm text-[#203B2B] outline-none placeholder:text-[#A1AAA0]"
          />
        </div>
      </div>

      <p className="mt-2 text-xs text-[#849184]">
        {bn
          ? `সেভ হবে: ${countryCode} ${value || "আপনার ফোন নম্বর"}`
          : `Saved format: ${countryCode} ${value || "your phone number"}`}
      </p>
    </div>
  );
}

export default CountryPhoneField;