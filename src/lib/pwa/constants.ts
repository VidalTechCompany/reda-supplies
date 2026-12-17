export const APP_NAME = "Reda Supplies";
export const APP_SHORT_NAME = "REDA";
export const APP_DESCRIPTION =
  "Browse and order quality tree, fruit and vegetable seedlings from Reda Supplies. Growing better farms. Building a greener future.";

export const THEME_COLOR = "#193B18";
export const BACKGROUND_COLOR = "#F5F8F2";

export const PUBLIC_NAV = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Updates", href: "/news" },
  { name: "Contact", href: "/contact" },
] as const;

export const PRIMARY_NAV = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Services", href: "/services" },
  { name: "Updates", href: "/news" },
  { name: "Gallery", href: "/gallery" },
  { name: "About", href: "/about" },
  { name: "Team", href: "/team" },
  { name: "Contact", href: "/contact" },
  { name: "Customer Care", href: "/customer-care" },
  { name: "Payments", href: "/payments" },
] as const;

export const CONTACT = {
  phonePrimary: "+254768341575",
  phoneSecondary: "+254768341585",
  phoneDisplay: "+254 768 341 575",
  email: "info@redasupplies.co.ke",
  location: "Makutano-Rukanga, off Nairobi–Nyeri Highway, Kenya",
  whatsapp: "254768341575",
} as const;

export const WHATSAPP_URL = `https://wa.me/${CONTACT.whatsapp}`;