import { twMerge } from "tailwind-merge";

/** Joins class names, skipping falsy values; later Tailwind classes override earlier conflicting ones. */
export function cn(...parts: (string | false | null | undefined)[]) {
  return twMerge(parts.filter(Boolean).join(" "));
}
