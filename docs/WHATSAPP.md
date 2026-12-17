# WhatsApp and enquiry follow-up

Settings live in **Admin > Settings > Enquiry follow-up** (Super admin). The company WhatsApp
number is in **Admin > Settings > Contact and menus** (`whatsapp`, digits only with the country
code, e.g. `918122544644`).

## The flows

| Flow | How it works |
|---|---|
| Visitor sends an enquiry (callback, site visit, contact, FAQ, JD / JV, investment) | The lead is saved and the team emailed. The thank-you message then counts down (2 seconds by default) and opens the company's WhatsApp chat with the message filled in (reference, name, enquiry, project). "Continue on WhatsApp" is there if the browser blocks it; "Stay on this page" cancels. |
| Channel Partner application | Saved and emailed to **Partner enquiries email** (empty: the sales email). The applicant sees only the thank-you message. |
| Staff reply | **Reply on WhatsApp** in Admin > CRM (list and lead page) and Admin > Enquiries opens the number the person entered, with the message for that kind of lead. A note "Opened a WhatsApp reply" is added to the lead. |
| Email to the team | Includes the same "Reply on WhatsApp" link. |

Messages can use `{name}`, `{ref}`, `{enquiry}`, `{project}` and, in staff replies, `{staff}`
(the first name of the staff member). A line whose placeholders all come out empty is left out,
so "Project: {project}" disappears for a callback.

## Who can do what

| Role | See leads | Change status, add notes, Reply on WhatsApp | Enquiries page | Follow-up settings |
|---|---|---|---|---|
| Super admin | All | Yes | Yes | Yes |
| Sales | All | Yes | Yes | No |
| Viewer | All (CRM only) | No: no call, WhatsApp or email buttons | No | No |
| Customer | No | No | No | No |

## Free wa.me links vs the paid WhatsApp Business API

wa.me links are free and need no account. They only **open** a chat with the text filled in;
a person always presses Send, from whatever WhatsApp is on that phone or computer. For replies to
come from the company number, staff should use WhatsApp Business on the company number (on the
phone, or linked to WhatsApp Web / desktop).

| Flow | wa.me (built, free) | Needs the paid API |
|---|---|---|
| Visitor taken to WhatsApp after an enquiry | ✅ | |
| Staff reply from the CRM or the team email | ✅ | |
| Automatic confirmation to the visitor, with nobody pressing Send | | ✅ |
| New-lead alerts to the sales team on WhatsApp | | ✅ |
| Sending from the website on the company number without a phone | | ✅ |
| Customers' replies appearing in the CRM | | ✅ |
| Delivered / read status | | ✅ |

The API comes from Meta (directly, or through a provider such as Twilio, Gupshup or Interakt).
It needs a verified business, message templates approved by Meta, and Meta charges for messages
the business starts. When it is added, the place to send messages is step 4 of `submitLead`
(`src/modules/leads/submit.ts`), next to the team email.
