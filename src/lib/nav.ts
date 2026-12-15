export type NavLink = {
  label: string;
  href: string;
};

export type NavGroup = {
  label: string;
  children: NavLink[];
};

export function isNavGroup(item: NavLink | NavGroup): item is NavGroup {
  return "children" in item;
}

export const primaryNav: (NavLink | NavGroup)[] = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "The Band", href: "/band" },
  { label: "The Science", href: "/the-science" },
  { label: "Inside The App", href: "/inside-the-app" },
  {
    label: "About",
    children: [
      { label: "About Us", href: "/about" },
      { label: "Journal", href: "/journal" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

// The business route sits apart from the consumer links: the header shows it
// as its own outlined button beside "Join The Waitlist", so HR and operations
// buyers reach the enterprise case without reading consumer pages first.
export const organisationsNav: NavLink = { label: "For Organisations", href: "/for-organisations" };

// Full footer site menu — Title Case per Copy V2. "The Science" was
// previously removed from this list specifically (the "Final Copy for
// Home Page" doc's own footer enumeration didn't include it, while the
// /the-science page itself stayed untouched) — the client has since
// explicitly asked for it back in the nav, in both places, so it's
// restored here too, in the same "after The Band" position as
// primaryNav above.
export const footerNav: NavLink[] = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "The Band", href: "/band" },
  { label: "The Science", href: "/the-science" },
  { label: "Inside The App", href: "/inside-the-app" },
  { label: "For Organisations", href: "/for-organisations" },
  { label: "Privacy And Your Data", href: "/privacy" },
  { label: "About Us", href: "/about" },
  { label: "Join The Waitlist", href: "/waitlist" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
  { label: "FAQ", href: "/faq" },
  { label: "Journal", href: "/journal" },
];

export const legalNav: NavLink[] = [
  { label: "Privacy Policy", href: "/legal/privacy-policy" },
  { label: "Terms Of Use", href: "/legal/terms-of-use" },
];

export const socialLinks: (NavLink & { ariaLabel: string })[] = [
  { label: "Instagram", href: "https://www.instagram.com/neuroatlas.co/", ariaLabel: "Instagram profile" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/neuroatlasgroup/", ariaLabel: "LinkedIn profile" },
];

export const contactEmail = "hello@neuroatlas.org.uk";

export const companyDetails = {
  legalName: "NeuroAtlas Private Limited",
  registeredOffice: "A-1/4 MIDC, Shendra SEZ Area, Chhatrapati Sambhajinagar, Maharashtra 431154, India",
  gstin: "27AAJCD2378N1Z2",
};

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://neuroatlas.in";
