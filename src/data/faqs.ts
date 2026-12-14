import type { Faq } from "@/types/content";

// FAQ answers come from shrigurukeshavprojects.com (Dec 2026) plus SGK process notes from the design.
// Later this comes from the "faqs" table. showOnHome marks the three shown on the home page.
export const faqs: Faq[] = [
  { category: "Loans", showOnHome: true, q: "How do I finance a real estate plot?", a: "If the plot is approved for residential use, you can apply for a mortgage (plot loan). Otherwise, a commercial or land loan is the usual route." },
  { category: "Buying", showOnHome: true, q: "How do I buy a real estate plot?", a: "Shortlist the plots that suit you, complete due diligence on the title and approvals, negotiate the price, then sign a written agreement and make the payment." },
  { category: "Buying", showOnHome: true, q: "What costs are associated with buying a plot?", a: "Besides the purchase price, budget for closing costs, title search fees, survey fees, appraisal fees and any financing charges." },
  { category: "Buying", showOnHome: false, q: "How do I book a plot?", a: "Request a hold on the plot, visit the site with our team, then pay the token at our office. Sales records the booking for you." },
  { category: "Legal", showOnHome: false, q: "Are the layouts approved?", a: "Yes. Each project page shows its DTCP or BMRDA approval number, and the RERA number with a QR code where one is issued." },
  { category: "Site visits", showOnHome: false, q: "Is the site visit free?", a: "Yes. Pick a slot, and choose pickup from Hoskote or Bengaluru if you need it." },
  { category: "Loans", showOnHome: false, q: "Can I get a loan for a plot?", a: "Most projects are approved by partner banks. Ask sales for the current list." },
  { category: "NRI", showOnHome: false, q: "Can NRIs buy?", a: "Yes. Documents can be shared online and registration can be done through power of attorney." },
  { category: "Buying", showOnHome: false, q: "How long is a plot held for me?", a: "Once sales approves your hold request, the plot is held until the expiry time shown in your dashboard. Pay the token before then to book it." },
  { category: "Buying", showOnHome: false, q: "Can I pay online?", a: "No. Bookings are made at our office after the token is paid. We never ask for payment through the website." },
  { category: "Legal", showOnHome: false, q: "Can I see the documents before visiting?", a: "Yes. Sign in and open the Documents section on any project page to view the approvals and title papers." },
  { category: "Loans", showOnHome: false, q: "How much loan can I get on a plot?", a: "Banks usually fund 70 to 80 percent of the plot cost. Use the EMI calculator to check your monthly payment." },
  { category: "NRI", showOnHome: false, q: "Can my family visit the site for me?", a: "Yes. Book a site visit in their name and we will walk them through the plot and the papers." },
  { category: "Site visits", showOnHome: false, q: "Do you pick up from Bengaluru?", a: "Yes. Choose pickup from Hoskote or Bengaluru when you book, and sales will arrange the car." },
];
