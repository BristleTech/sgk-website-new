/** /privacy: see src/components/legal/LegalPage.tsx and the text in src/data/company.ts. */
import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const generateMetadata = () => legalMetadata("privacy");

export default function Page() {
  return <LegalPage slug="privacy" />;
}
