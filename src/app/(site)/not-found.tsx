/** 404 for notFound() inside public pages (e.g. an unknown project); the (site) layout already adds the header and footer. */
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export default function NotFound() {
  return <NotFoundContent />;
}
