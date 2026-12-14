/**
 * cn(): joins CSS class names and skips empty ones.
 * Example: cn("card", isOpen && "open")  ->  "card open"  or  "card"
 */

/** Joins class names, skipping empty values. */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
