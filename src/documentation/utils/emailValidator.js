// সাধারণ ও জনপ্রিয় ভেরিফাইড ইমেইল প্রোভাইডারসমূহ
const ALLOWED_PROVIDERS = [
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "live.com",
  "proton.me",
  "protonmail.com",
];

export function isTrustedEmail(email) {
  if (!email || !email.includes("@")) return false;
  const domain = email.trim().toLowerCase().split("@")[1];
  // অনুমোদিত প্রোভাইডার অথবা শিক্ষাপ্রতিষ্ঠানের .edu / .ac.bd ডোমেইন
  return (
    ALLOWED_PROVIDERS.includes(domain) ||
    domain.endsWith(".edu") ||
    domain.endsWith(".edu.bd") ||
    domain.endsWith(".ac.bd")
  );
}
