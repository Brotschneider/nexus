import { House, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Shown in the mobile bottom bar (max 5). */
  mobile: boolean;
}

/** Only sections that are actually playable appear here; new phases add entries. */
export const navItems: NavItem[] = [
  { to: "/", label: "Nexus", icon: House, mobile: true },
  { to: "/profile", label: "Profile", icon: UserRound, mobile: true },
];
