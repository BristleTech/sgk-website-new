# Verify before launch

The design marks the items below as **sample** or **placeholder** content. Each one must be
checked by SGK (and legal text by a lawyer) before the site goes live.

**Fix these in the admin, not in the files.** The website now reads everything from the database:
projects in Admin > Projects, plots in Plots, rates in Pricing, and the rest in Settings, Content,
Careers, Area rates and Calculators. "File" shows the sample each value started from (what
`npm run db:seed` loads, and what a section shows until it is first saved in the admin).

## 1. Project approvals and RERA

| Project | Item | Current sample value | File |
|---|---|---|---|
| Timmiri Township | DTCP approval number | `DTCP/SAMPLE/2024/112` | `src/data/projects.ts` |
| Timmiri Township | RERA number | none | `src/data/projects.ts` |
| Chintamani Layout | BMRDA approval number | `BMRDA/SAMPLE/2025/014` | `src/data/projects.ts` |
| Chintamani Layout | RERA number | `PRM/KA/RERA/1250/SAMPLE/0001` | `src/data/projects.ts` |
| Near Vemu College | Approval type and number | `DTCP`, no number | `src/data/projects.ts` |
| Gudimallam Airport Venture | Approval type and number | `DTCP`, no number | `src/data/projects.ts` |
| All projects | "Sanctioned DTCP layout" and other "Merits" claims | as written | `src/data/projects.ts` |
| All projects | Document list (title deed, EC, brochure, RERA certificate) | names only, no files | `src/data/projects.ts` |
| FAQ | "Each project page shows its DTCP or BMRDA approval number, and the RERA number with a QR code" | as written | `src/data/faqs.ts` |

## 2. Prices and plot inventory

| Item | Current sample value | File |
|---|---|---|
| Base rate per sq ft | Timmiri ₹1,850 · Chintamani ₹3,200 · Vemu ₹1,500 · Gudimallam ₹2,200 | `src/data/projects.ts` (`rates`) |
| Corner and park-facing extra | +₹150 and +₹100 per sq ft | `src/data/projects.ts` |
| Plot count, sizes, facing, road width, status | Generated sample: 40 plots each for Timmiri and Chintamani; 35 plots (20 available) for Vemu and Gudimallam | `src/data/projects.ts` (`generateSamplePlots`) |
| "from ₹ … /sqft" and "N of M plots available" on cards | Worked out from the sample plots | `src/lib/content/index.ts` |
| Project story numbers | Timmiri "3 towers, 40 ft main road, 2 parks"; Vemu "35 plots, 20 available" | `src/data/projects.ts` |
| Amenity and connectivity distances (km) | as written | `src/data/projects.ts` |
| Map coordinates (lat/lng) | approximate | `src/data/projects.ts` |

## 3. Calculator rates (stage 3)

| Item | Current sample value |
|---|---|
| Stamp duty / registration | Karnataka 5.6% / 1% · Andhra Pradesh 5% / 1% · Tamil Nadu 7% / 2% |
| Development charge | Karnataka ₹150/sq ft · AP and TN ₹120/sq ft, with 18% GST |
| Legal fee | Karnataka ₹15,000 · AP and TN ₹12,000 |
| Premiums | Corner 5% · Park 3% · East facing 2% |
| Loan defaults | 8.75% for 15 years, ₹2,00,000 down payment, source "Indicative rates from SGK partner banks", updated 1 Nov 2026 |
| Area rates (pincode lookup, **now open to visitors**) | Guidance and market rates and the 2024–2026 trend for Hoskote, Malur, Whitefield, KR Puram, Devanahalli, Chittoor; sources "State registration department" and "SGK sales desk survey". Replace with real figures in Admin > Area rates before launch. Any other pincode shows the nearest of these within 40 km |
| Price analysis | Behind sign-in, so only a locked preview shows for now. When sign-in is built: yearly growth 6% to 11%, past sale rates per project, and its disclaimer text |
| All calculator data | `src/data/tools.ts` |
| Partner commission | 1.5%, "Paid after the buyer's sale agreement is signed" |

## 4. Home page figures

| Item | Current value | File |
|---|---|---|
| Stats | 5+ years · 600+ happy customers · 700+ active channel partners · 100+ in-house professionals | `src/data/home.ts` |
| "Over 6,000 families and investors" | In the design's backup hero text; not shown on the site. It conflicts with "600+ happy customers" | – |
| Hero slide claims | "Compound walls, a staffed gate and CCTV from day one", "under an hour from Bengaluru", "Roads, drains and street lights are built before registration", "Free site visits every day", "Pick-up from Hoskote or Bengaluru" | `src/data/home.ts` |
| Trust text | Says "across Andhra Pradesh and Tamil Nadu", while the tagline lists four states | `src/data/home.ts` |
| Featured banner | Text describes the Garden City 3D walkthrough (title "Garden City", gated entrance, boom barriers, wide roads, green avenue), but "View layout" opens the featured project (Timmiri Township): confirm Garden City is that project, or mark the right project as featured | Admin > Content > Home page ("Featured") |

## 5. Testimonials

| Item | Current value | File |
|---|---|---|
| Krishna, Rajesh, Kavitha: names, places, quotes | from the live site: confirm each customer agreed to be shown | `src/data/testimonials.ts` |
| YouTube links | `SGKsample01`, `SGKsample02`, `SGKsample03` are **fake IDs**: pressing play shows a YouTube error until real links are added | `src/data/testimonials.ts` |
| Poster photos | stock photos `tm-1.jpg` to `tm-3.jpg`, not the real customers | `public/img` |
| About page quote | Krishna's quote reused | `src/data/testimonials.ts` (first entry) |

## 6. Legal text: needs a lawyer's review

| Page | Sample wording dated (file: `src/data/company.ts`) |
|---|---|
| Privacy policy | 11 Dec 2026 |
| Terms of use | 11 Dec 2026 |
| RERA disclaimer | 24 Nov 2026 |

The design's own note: "Sample wording: have it checked by your lawyer before launch."

## 7. Other placeholders

| Item | Current value | File |
|---|---|---|
| LinkedIn and X links | Empty and hidden. Add SGK's pages (and Threads, Telegram or Pinterest if used) | Admin > Settings > Contact and menus > Social media |
| Photos | All hero, project, gallery, about, office and partner photos are Unsplash stock images. Home page banners can be replaced with uploads | `public/img`, or Admin > Content > Home page (Upload a picture) |
| Gallery "Drone walkthrough" link | `https://www.youtube.com/` | `src/data/projects.ts` |
| Partner explainer videos | The design had fake YouTube IDs (`SGKgrowvid1` etc.). They were removed, so each partner page shows a photo with "Video coming soon" until real links go in `video` | `src/data/company.ts` |
| Partner registration URLs | `growthpartner.shrigurukeshavprojects.com`, `channel.sgkprojects.in/register`, `strategic.sgkprojects.in/register`: check they exist | `src/data/company.ts` |
| Partner logos | "Partner bank 1–4", "Channel partner A–B" | `src/data/company.ts` |
| Branch offices | Only city names; street addresses, hours, phones and map links still to come from SGK; every branch uses the head-office phone; branch photos are stock images rotated across branches; the map is a drawing that opens Google Maps | `src/data/company.ts` |
| Careers | 3 jobs and 2 internships, with duties, are sample openings | `src/data/company.ts` |
| Insights | 3 articles, including "rates rose about 11% this year", are sample text; author names "SGK research desk" / "SGK legal team" | `src/data/company.ts` |
| Site-visit slots (stage 3) | Weekday slots, capacity 2, blackout dates 26 Nov, 25 Dec, 1 Jan | `src/data/tools.ts` |
| Forms | All forms save a lead in the admin and email the team, except the careers application, which is still a demo (resume uploads need file storage) | `src/modules/leads/submit.ts`, `src/components/careers/ApplyForm.tsx` |
| Lead alert emails | Go to `email` (sales) or `investEmail` (JD / JV, investment) in site settings, and partner applications to "Partner enquiries email" (empty: sales): check the mailboxes exist | Admin > Settings |
| WhatsApp messages | The message visitors send after an enquiry and the staff reply messages are sample wording; the company WhatsApp number must be the one staff answer | Admin > Settings > Enquiry follow-up |
| Landmarks on the layout explorer (stage 2) | Names, distances and drive times (e.g. "Engineering College 6.2 km, 13 min") are sample values, and their positions on the picture are approximate | `src/data/landmarks.ts` |
| Project connectivity and amenities (stage 2) | Distances such as "Chennai 110 km" and amenity names are sample values | `src/data/projects.ts` |
| Aerial and street views (stage 2) | Illustrated stand-ins. Set a real drone panorama (2400 × 1000) in `PANO_IMAGE_URL`, then trace plot outlines over it | `src/lib/aerial-art.ts` |
| Project documents list (stage 2) | Document names are samples. Every visitor sees "Sign in to view": the documents themselves aren't stored yet | `src/data/projects.ts` |
| "Live" plot availability wording (stage 2) | Plot statuses now come from the database and change as soon as staff update them in Admin > Plots; the seeded statuses are still sample values until real ones are entered | Admin > Plots |
| Brochure download (stage 2) | Shows a placeholder message; no PDF yet | `src/components/projects/LayoutExplorer.tsx` |
| About book (stage 4) | Eight pages of company story ("since 2022", "four states", values text) taken from the design | `src/data/company.ts` |
| MD's Note (stage 4) | Message, name "Sri Arani Shivakumar", title "Founder and Managing Director", photo and signature image: confirm with the MD | `src/data/company.ts` |
| JD / JV and investment text (stage 4) | Promises such as "Our team visits your land within a week", "Quarterly updates", investment ranges | `src/data/company.ts` |
| Sign-in and email | Needs `DATABASE_URL` and SMTP settings on the server. Without SMTP nobody can sign in. See docs/DATABASE.md | `.env.local` on the server |
| Sign-in email text | "Your SGK sign-in code: 123456" plain-text email: check the wording | `src/modules/auth/actions.ts` |
| Contact consent wording | "I agree to be contacted by SGK about my enquiry by phone, WhatsApp and email." (from the design): check with your lawyer, and link the privacy policy | `src/modules/auth/LoginForm.tsx` |
| Locked content | Investor deck, project documents and price analysis still show "Sign in" to everyone, because their files and data aren't stored yet | – |
| Staff module screens | Media, Documents and 3D studio still show "Coming in a later step" (they need file uploads) | `src/modules/admin/` |
| Form reply promises (stage 4) | Success texts such as "reply within one working day" and "within 2 working days" | the page that shows each form |
