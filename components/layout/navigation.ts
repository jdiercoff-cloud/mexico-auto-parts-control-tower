export type NavIconName =
  | "overview"
  | "shipments"
  | "suppliers"
  | "compliance"
  | "cost"
  | "risk"
  | "news";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIconName;
}

export const navItems: NavItem[] = [
  { href: "/", label: "Executive Overview", icon: "overview" },
  { href: "/shipments", label: "Shipment Visibility", icon: "shipments" },
  { href: "/suppliers", label: "Supplier Management", icon: "suppliers" },
  { href: "/compliance", label: "Tariff & Compliance", icon: "compliance" },
  { href: "/landed-cost", label: "Landed Cost Analysis", icon: "cost" },
  { href: "/country-risk", label: "Country Risk", icon: "risk" },
  { href: "/news-intelligence", label: "News & Intelligence", icon: "news" },
];

export function isNavItemActive(href: string, pathname: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
