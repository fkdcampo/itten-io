import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";

const countryNames = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const priority: CountryCode[] = ["BR", "PT"];
const countries = [
  ...priority,
  ...getCountries()
    .filter((code) => !priority.includes(code))
    .sort((a, b) => (countryNames.of(a) ?? a).localeCompare(countryNames.of(b) ?? b, "pt-BR")),
];

export function CountrySelect({ value, onChange, className }: {
  value: CountryCode;
  onChange: (value: CountryCode) => void;
  className?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor="f-country" className="f-mono text-xs uppercase">País / DDI</label>
      <select
        id="f-country"
        autoComplete="country"
        value={value}
        onChange={(event) => onChange(event.target.value as CountryCode)}
        className={className}
        data-testid="select-country"
      >
        {countries.map((code) => (
          <option key={code} value={code} className="bg-[var(--paper)] text-[var(--ink)]">
            {countryNames.of(code) ?? code} (+{getCountryCallingCode(code)})
          </option>
        ))}
      </select>
    </div>
  );
}
