/**
 * 404 PAGE for addresses that match no page at all. It sits outside the
 * (site) layout, so it adds the header and footer itself.
 */
import { SiteChrome } from "@/components/layout/SiteChrome";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
