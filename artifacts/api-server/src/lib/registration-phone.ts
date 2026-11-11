import { getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js";

export function normalizeRegistrationPhone(value: string, country: string): string | null {
  if (!isSupportedCountry(country)) return null;
  const phone = parsePhoneNumberFromString(value, { defaultCountry: country, extract: false });
  if (!phone?.isPossible() || phone.countryCallingCode !== getCountryCallingCode(country)) return null;
  return phone.number.slice(1);
}
